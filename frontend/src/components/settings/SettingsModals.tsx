import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Check, Monitor, Moon, Sun, Trash2, User } from 'lucide-react';
import type { LearnGameId } from '../../types/learn';
import type { ThemePreference } from '../../types/settings';
import { LEARN_GAMES } from '../../data/learnGames';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';

export interface EditProfileSheetProps {
  isOpen: boolean;
  userName: string;
  email: string;
  avatarDataUrl: string | null;
  onClose: () => void;
  onSave: (data: { userName: string; email: string; avatarDataUrl: string | null }) => void;
}

export function EditProfileSheet({
  isOpen,
  userName,
  email,
  avatarDataUrl,
  onClose,
  onSave,
}: EditProfileSheetProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [nameInput, setNameInput] = useState(userName);
  const [emailInput, setEmailInput] = useState(email);
  const [avatar, setAvatar] = useState<string | null>(avatarDataUrl);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setError('Username is required.');
      return;
    }
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    onSave({
      userName: nameInput.trim(),
      email: emailInput.trim(),
      avatarDataUrl: avatar,
    });
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3 py-1">
          <div className="relative h-20 w-20 rounded-full bg-green-6 text-white flex items-center justify-center overflow-hidden shadow-soft">
            {avatar ? (
              <img src={avatar} alt="Profile avatar" className="h-full w-full object-cover" />
            ) : (
              <User className="w-9 h-9" />
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Camera className="w-3.5 h-3.5" />}
              onClick={() => fileRef.current?.click()}
            >
              Change Photo
            </Button>
            {avatar && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => setAvatar(null)}
              >
                Remove
              </Button>
            )}
          </div>
        </div>

        <Input
          label="Username"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="Your display name"
        />

        <Input
          label="Email Address"
          type="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="you@example.com"
          error={error ?? undefined}
        />

        <div className="flex items-center gap-2.5 pt-1">
          <Button variant="outline" size="lg" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Check className="w-4 h-4 stroke-[2.75]" />}
          >
            Save Profile
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}

export interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
  onSuccess,
}: ChangePasswordModalProps) {
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentPw.trim()) {
      setError('Enter your current password.');
      return;
    }
    if (newPw.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      setError('New passwords do not match.');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setError(null);
    onSuccess();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      subtitle="Frontend preview — will sync with backend auth when connected."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Current Password"
          type="password"
          value={currentPw}
          onChange={(e) => setCurrentPw(e.target.value)}
          placeholder="Enter current password"
        />
        <Input
          label="New Password"
          type="password"
          value={newPw}
          onChange={(e) => setNewPw(e.target.value)}
          placeholder="At least 8 characters"
        />
        <Input
          label="Confirm New Password"
          type="password"
          value={confirmPw}
          onChange={(e) => setConfirmPw(e.target.value)}
          placeholder="Re-enter new password"
          error={error ?? undefined}
        />

        <div className="flex items-center gap-2.5 pt-2">
          <Button variant="outline" size="md" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" fullWidth>
            Update Password
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export interface ThemeSelectorSheetProps {
  isOpen: boolean;
  currentTheme: ThemePreference;
  onClose: () => void;
  onSelectTheme: (theme: ThemePreference) => void;
}

const THEME_OPTIONS: Array<{
  id: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  { id: 'light', label: 'Light Mode', description: 'Bright, calm study palette', icon: Sun },
  { id: 'dark', label: 'Dark Mode', description: 'Easy on the eyes at night', icon: Moon },
  {
    id: 'system',
    label: 'System Default',
    description: 'Matches your device appearance',
    icon: Monitor,
  },
];

export function ThemeSelectorSheet({
  isOpen,
  currentTheme,
  onClose,
  onSelectTheme,
}: ThemeSelectorSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Appearance">
      <div className="space-y-2.5">
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = currentTheme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSelectTheme(opt.id);
                onClose();
              }}
              className={[
                'w-full flex items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all',
                isSelected
                  ? 'bg-green-2/60 border-2 border-green-6'
                  : 'bg-white border border-border-subtle hover:bg-surface-subtle/60',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-subtle text-ink-primary">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-ink-primary">{opt.label}</p>
                  <p className="text-xs font-medium text-ink-secondary">{opt.description}</p>
                </div>
              </div>

              {isSelected && <Check className="w-5 h-5 text-green-7 stroke-[2.75]" />}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}

export interface StudyPreferencesSheetProps {
  isOpen: boolean;
  defaultGameId: LearnGameId;
  dailyGoalTarget: number;
  onClose: () => void;
  onChangeDefaultGame: (gameId: LearnGameId) => void;
  onChangeDailyGoal: (target: number) => void;
}

const DAILY_GOAL_OPTIONS = [10, 20, 30, 50];

export function StudyPreferencesSheet({
  isOpen,
  defaultGameId,
  dailyGoalTarget,
  onClose,
  onChangeDefaultGame,
  onChangeDailyGoal,
}: StudyPreferencesSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Study Goal & Default Mode">
      <div className="space-y-5">
        <div>
          <p className="text-sm font-extrabold text-ink-primary mb-2.5">
            Daily Study Goal (cards / day)
          </p>
          <div className="grid grid-cols-4 gap-2">
            {DAILY_GOAL_OPTIONS.map((target) => {
              const isSelected = dailyGoalTarget === target;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => onChangeDailyGoal(target)}
                  className={[
                    'rounded-xl py-2.5 text-sm font-extrabold transition-all',
                    isSelected
                      ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                      : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                  ].join(' ')}
                >
                  {target}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-sm font-extrabold text-ink-primary mb-2.5">Default Study Mode</p>
          <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
            {LEARN_GAMES.map((game) => {
              const isSelected = defaultGameId === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onChangeDefaultGame(game.id)}
                  className={[
                    'w-full flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-left transition-all',
                    isSelected
                      ? 'bg-green-2/60 border-2 border-green-6'
                      : 'bg-white border border-border-subtle hover:bg-surface-subtle/60',
                  ].join(' ')}
                >
                  <span className="text-sm font-extrabold text-ink-primary">{game.title}</span>
                  {isSelected && <Check className="w-4 h-4 text-green-7 stroke-[2.75]" />}
                </button>
              );
            })}
          </div>
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    </BottomSheet>
  );
}

export interface LegalDocModalProps {
  docType: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalDocModal({ docType, onClose }: LegalDocModalProps) {
  if (!docType) return null;

  const isPrivacy = docType === 'privacy';
  return (
    <Modal
      isOpen={Boolean(docType)}
      onClose={onClose}
      title={isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
      subtitle="Last updated December 2026"
    >
      <div className="space-y-3 text-xs sm:text-sm font-medium text-ink-secondary leading-relaxed">
        {isPrivacy ? (
          <>
            <p>
              Aralcade stores your study decks, preferences, schedules, and coin progress locally on
              your device during this preview phase.
            </p>
            <p>
              We never sell your personal data or study materials. You can edit your profile or
              delete your local account data at any time from Settings.
            </p>
          </>
        ) : (
          <>
            <p>
              By using Aralcade, you agree to use the app for personal educational and study
              purposes.
            </p>
            <p>
              Virtual coins earned through review sessions and games have no monetary value and are
              used solely to unlock in-app study modes.
            </p>
          </>
        )}
        <div className="pt-2">
          <Button variant="primary" size="md" fullWidth onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  onConfirmDelete,
}: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = useState('');
  const canDelete = confirmText.trim().toUpperCase() === 'DELETE';

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setConfirmText('');
        onClose();
      }}
      title="Delete Account"
      subtitle="This will remove your local profile, schedules, coins, and unlocked games."
    >
      <div className="space-y-4">
        <p className="text-xs sm:text-sm font-semibold text-status-error bg-status-error-soft border border-status-error/25 rounded-2xl p-3.5">
          This action cannot be undone. Type <strong>DELETE</strong> below to confirm.
        </p>

        <Input
          label="Type DELETE to confirm"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="DELETE"
        />

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => {
              setConfirmText('');
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            fullWidth
            disabled={!canDelete}
            onClick={() => {
              setConfirmText('');
              onConfirmDelete();
            }}
          >
            Delete Account
          </Button>
        </div>
      </div>
    </Modal>
  );
}
