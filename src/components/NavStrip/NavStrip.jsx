import { NavLink } from 'react-router-dom';
import { Icon } from '../Icon/Icon.jsx';
import { useApp } from '../../context/AppContext.jsx';
import styles from './NavStrip.module.css';

const TABS = [
  { to: '/blind', label: 'Blind', icon: 'mask' },
  { to: '/classic', label: 'Classic', icon: 'camera' },
  { to: '/roulette', label: 'Roulette', icon: 'phone' },
  { to: '/hub', label: 'Hub', icon: 'pin' },
  { to: '/chats', label: 'Chats', icon: 'chat', badge: true }
];

/**
 * Tangle's signature black, slightly tilted pill navigation strip
 * with crisp off-white text and sketched red/white icons.
 */
export function NavStrip() {
  const { unreadCount } = useApp();

  return (
    <nav className={styles.outer} aria-label="Primary app navigation">
      <div className={styles.strip}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              [styles.item, isActive ? styles.active : ''].filter(Boolean).join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={tab.icon}
                  size={16}
                  color={isActive ? 'var(--paper-bright)' : 'var(--thread-line)'}
                />
                <span className={styles.label}>{tab.label}</span>
                {tab.badge && unreadCount > 0 && !isActive ? (
                  <span className={styles.dot} aria-label={`${unreadCount} unread`} />
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
