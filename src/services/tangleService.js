import questionsData from '../data/questions.json';
import usersData from '../data/users.json';
import chatsData from '../data/chats.json';
import gamesData from '../data/games.json';
import placesData from '../data/places.json';
import { readStore, writeStore } from './storage.js';

const DEFAULT_PREFERENCES = {
  modes: {
    blind: true,
    classic: true,
    roulette: false
  },
  dealbreakers: {
    smoke_free: { selected: false, soft: true },
    cats_ok: { selected: true, soft: true },
    slow_burn: { selected: false, soft: true },
    no_small_talk: { selected: true, soft: false },
    wants_honesty: { selected: true, soft: false },
    spontaneous: { selected: false, soft: true },
    music_nerd: { selected: false, soft: true },
    quiet_mornings: { selected: false, soft: true },
    city_walk: { selected: true, soft: true }
  }
};

export const tangleService = {
  async getQuestions() {
    return questionsData;
  },

  async getUsers() {
    return usersData;
  },

  async getSeededChats() {
    return chatsData;
  },

  async getGames() {
    return gamesData;
  },

  async getPlaces() {
    return placesData;
  },

  loadHubState() {
    return readStore('hub', {
      cityId: placesData.defaultCityId,
      customCityLabel: '',
      pinnedIds: ['p_1']
    });
  },

  saveHubState(hub) {
    return writeStore('hub', hub);
  },

  loadSafetyState() {
    return readStore('safety', {
      paused: false,
      blindVisible: true,
      classicVisible: true,
      hiddenNames: '',
      blockedUsers: [],
      reports: []
    });
  },

  saveSafetyState(safety) {
    return writeStore('safety', safety);
  },

  loadOnboardingState() {
    return readStore('onboarding', {
      answers: {},
      currentIndex: 0,
      completed: false,
      nickname: ''
    });
  },

  saveOnboardingState(state) {
    return writeStore('onboarding', state);
  },

  resetOnboardingState() {
    const empty = { answers: {}, currentIndex: 0, completed: false, nickname: '' };
    writeStore('onboarding', empty);
    return empty;
  },

  loadPreferences() {
    return readStore('preferences', DEFAULT_PREFERENCES);
  },

  savePreferences(prefs) {
    return writeStore('preferences', prefs);
  },

  loadChats() {
    return readStore('chats', chatsData);
  },

  saveChats(chats) {
    return writeStore('chats', chats);
  }
};
