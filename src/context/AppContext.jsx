import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { tangleService } from '../services/tangleService.js';

const AppContext = createContext(null);

const AUTO_REPLIES = [
  'Okay wait, that answer just loosened the knot a little more.',
  'Low-key agree. Also I feel like we would split fries fairly.',
  'Noted. Writing that on the back of a receipt so I do not forget.',
  'That is weirdly charming. Are you free for a slow coffee sometime this week?',
  'Honestly? Zero notes. Same energy.'
];

export function AppProvider({ children }) {
  const [onboarding, setOnboarding] = useState(() => tangleService.loadOnboardingState());
  const [preferences, setPreferences] = useState(() => tangleService.loadPreferences());
  const [chats, setChats] = useState(() => tangleService.loadChats());
  const [hub, setHub] = useState(() => tangleService.loadHubState());
  const [safety, setSafety] = useState(() => tangleService.loadSafetyState());

  useEffect(() => {
    tangleService.saveOnboardingState(onboarding);
  }, [onboarding]);

  useEffect(() => {
    tangleService.savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    tangleService.saveChats(chats);
  }, [chats]);

  useEffect(() => {
    tangleService.saveHubState(hub);
  }, [hub]);

  useEffect(() => {
    tangleService.saveSafetyState(safety);
  }, [safety]);

  const setAnswer = useCallback((questionId, value) => {
    setOnboarding((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: value
      }
    }));
  }, []);

  const setCurrentIndex = useCallback((index) => {
    setOnboarding((prev) => ({ ...prev, currentIndex: index }));
  }, []);

  const setNickname = useCallback((nickname) => {
    setOnboarding((prev) => ({ ...prev, nickname }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarding((prev) => ({ ...prev, completed: true }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setOnboarding(tangleService.resetOnboardingState());
  }, []);

  const toggleMode = useCallback((modeKey) => {
    setPreferences((prev) => ({
      ...prev,
      modes: { ...prev.modes, [modeKey]: !prev.modes[modeKey] }
    }));
  }, []);

  const toggleDealbreaker = useCallback((id) => {
    setPreferences((prev) => {
      const curr = prev.dealbreakers[id] || { selected: false, soft: true };
      return {
        ...prev,
        dealbreakers: { ...prev.dealbreakers, [id]: { ...curr, selected: !curr.selected } }
      };
    });
  }, []);

  const toggleDealbreakerSoft = useCallback((id) => {
    setPreferences((prev) => {
      const curr = prev.dealbreakers[id] || { selected: false, soft: true };
      return {
        ...prev,
        dealbreakers: { ...prev.dealbreakers, [id]: { ...curr, soft: !curr.soft } }
      };
    });
  }, []);

  const sendMessage = useCallback((threadId, text, extra = {}) => {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== threadId) return chat;
        const nextLooseness = chat.untied
          ? 1
          : Math.min(0.95, Number((chat.knotLooseness + 0.08).toFixed(2)));
        return {
          ...chat,
          knotLooseness: nextLooseness,
          unread: false,
          lastActive: 'Just now',
          messages: [
            ...chat.messages,
            {
              id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              sender: 'me',
              text: trimmed,
              time: 'Just now',
              ...extra
            }
          ]
        };
      })
    );
  }, []);

  const appendMockReply = useCallback((threadId, customText) => {
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== threadId) return chat;
        const reply =
          customText || AUTO_REPLIES[chat.messages.length % AUTO_REPLIES.length];
        const nextLooseness = chat.untied
          ? 1
          : Math.min(0.95, Number((chat.knotLooseness + 0.05).toFixed(2)));
        return {
          ...chat,
          knotLooseness: nextLooseness,
          lastActive: 'Just now',
          messages: [
            ...chat.messages,
            {
              id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              sender: 'them',
              text: reply,
              time: 'Just now'
            }
          ]
        };
      })
    );
  }, []);

  const markRead = useCallback((threadId) => {
    setChats((prev) =>
      prev.map((chat) => (chat.id === threadId ? { ...chat, unread: false } : chat))
    );
  }, []);

  const toggleUntie = useCallback((threadId) => {
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== threadId) return chat;
        if (chat.untied) return chat;
        const nextMyUntie = !chat.myUntie;
        const becomesUntied = nextMyUntie && chat.theirUntie;
        return {
          ...chat,
          myUntie: nextMyUntie,
          untied: becomesUntied,
          knotLooseness: becomesUntied ? 1 : Math.max(chat.knotLooseness, 0.72),
          messages: becomesUntied
            ? [
                ...chat.messages,
                {
                  id: `sys_${Date.now()}`,
                  sender: 'system',
                  text: 'Both of you untied the knot. Photos are unlocked now.'
                }
              ]
            : chat.messages
        };
      })
    );
  }, []);

  const startOrSendThread = useCallback(
    (user, noteText, contextLabel) => {
      const trimmed = String(noteText || '').trim();
      const existing = chats.find((c) => c.userId === user.id);
      if (existing) {
        if (trimmed) {
          sendMessage(existing.id, trimmed, contextLabel ? { refLabel: contextLabel } : {});
        }
        return existing.id;
      }

      const newId = `c_${user.id.replace(/^u_/, '')}`;
      const newChat = {
        id: newId,
        userId: user.id,
        mode: 'classic',
        knotLooseness: 1,
        myUntie: true,
        theirUntie: true,
        untied: true,
        unread: false,
        lastActive: 'Just now',
        messages: [
          {
            id: `sys_${Date.now()}`,
            sender: 'system',
            text: contextLabel
              ? `You sent a thread to ${user.name}'s "${contextLabel}".`
              : `You sent a thread to ${user.name}.`
          },
          ...(trimmed
            ? [{ id: `m_${Date.now() + 1}`, sender: 'me', text: trimmed, time: 'Just now' }]
            : [])
        ]
      };
      setChats((prev) => [newChat, ...prev]);
      return newId;
    },
    [chats, sendMessage]
  );

  const startBlindThread = useCallback(
    (user) => {
      const existing = chats.find((c) => c.userId === user.id);
      if (existing) return existing.id;

      const newId = `c_${user.id.replace(/^u_/, '')}`;
      const newChat = {
        id: newId,
        userId: user.id,
        peerMeta: {
          id: user.id,
          nickname: user.nickname,
          name: user.name || user.nickname,
          distance: user.distance || 'nearby',
          portraitScene: user.portraitScene || user.variant || 'rain_window',
          moodLabel: user.moodLabel || user.vibe || 'Met in roulette',
          age: user.age || 22
        },
        mode: 'blind',
        knotLooseness: 0.2,
        myUntie: false,
        theirUntie: false,
        untied: false,
        unread: false,
        lastActive: 'Just now',
        messages: [
          {
            id: `sys_${Date.now()}`,
            sender: 'system',
            text: `Blind thread tied with ${user.nickname}. Photos stay hidden until both tap Untie.`
          }
        ]
      };
      setChats((prev) => [newChat, ...prev]);
      return newId;
    },
    [chats]
  );

  const setHubCity = useCallback((cityId) => {
    setHub((prev) => ({ ...prev, cityId }));
  }, []);

  const setCustomCityLabel = useCallback((customCityLabel) => {
    setHub((prev) => ({ ...prev, customCityLabel }));
  }, []);

  const togglePinPlace = useCallback((placeId) => {
    setHub((prev) => {
      const exists = prev.pinnedIds.includes(placeId);
      return {
        ...prev,
        pinnedIds: exists
          ? prev.pinnedIds.filter((id) => id !== placeId)
          : [...prev.pinnedIds, placeId]
      };
    });
  }, []);

  const updateSafety = useCallback((patch) => {
    setSafety((prev) => ({ ...prev, ...patch }));
  }, []);

  const blockUser = useCallback((label) => {
    const clean = String(label || '').trim();
    if (!clean) return;
    setSafety((prev) => ({
      ...prev,
      blockedUsers: prev.blockedUsers.includes(clean)
        ? prev.blockedUsers
        : [...prev.blockedUsers, clean]
    }));
  }, []);

  const unblockUser = useCallback((label) => {
    setSafety((prev) => ({
      ...prev,
      blockedUsers: prev.blockedUsers.filter((u) => u !== label)
    }));
  }, []);

  const submitReport = useCallback((target, reason) => {
    const cleanTarget = String(target || '').trim();
    if (!cleanTarget) return;
    setSafety((prev) => ({
      ...prev,
      reports: [
        { id: `rep_${Date.now()}`, target: cleanTarget, reason: reason || 'General concern' },
        ...prev.reports
      ]
    }));
  }, []);

  const value = useMemo(
    () => ({
      onboarding,
      preferences,
      chats,
      hub,
      safety,
      unreadCount: chats.filter((c) => c.unread).length,
      answeredCount: Object.keys(onboarding.answers).length,
      setAnswer,
      setCurrentIndex,
      setNickname,
      completeOnboarding,
      resetOnboarding,
      toggleMode,
      toggleDealbreaker,
      toggleDealbreakerSoft,
      sendMessage,
      appendMockReply,
      markRead,
      toggleUntie,
      startOrSendThread,
      startBlindThread,
      setHubCity,
      setCustomCityLabel,
      togglePinPlace,
      updateSafety,
      blockUser,
      unblockUser,
      submitReport
    }),
    [
      onboarding,
      preferences,
      chats,
      hub,
      safety,
      setAnswer,
      setCurrentIndex,
      setNickname,
      completeOnboarding,
      resetOnboarding,
      toggleMode,
      toggleDealbreaker,
      toggleDealbreakerSoft,
      sendMessage,
      appendMockReply,
      markRead,
      toggleUntie,
      startOrSendThread,
      startBlindThread,
      setHubCity,
      setCustomCityLabel,
      togglePinPlace,
      updateSafety,
      blockUser,
      unblockUser,
      submitReport
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
