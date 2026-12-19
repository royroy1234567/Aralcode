import { useState } from 'react';
import {
  Bell,
  CalendarClock,
  ChevronLeft,
  CircleDollarSign,
  FileText,
  Gamepad2,
  KeyRound,
  LogOut,
  Mail,
  Megaphone,
  Palette,
  Shield,
  Shuffle,
  Smartphone,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  User,
  Users,
  Volume2,
} from 'lucide-react';
import type { AppSettings, ThemePreference } from '../types/settings';
import { LEARN_GAMES } from '../data/learnGames';
import { AralcadeLogo } from '../components/common/AralcadeLogo';
import { Button } from '../components/common/Button';
import { IconButton } from '../components/common/IconButton';
import { Modal } from '../components/common/Modal';
import {
  ChangePasswordModal,
  DeleteAccountModal,
  EditProfileSheet,
  LegalDocModal,
  StudyPreferencesSheet,
  ThemeSelectorSheet,
} from '../components/settings/SettingsModals';
import {
  SettingsRow,
  SettingsSection,
  SettingsToggleRow,
} from '../components/settings/SettingsPrimitives';

export interface SettingsPageProps {
  userName: string;
  settings: AppSettings;
  onBack: () => void;
  onUpdateProfile: (data: {
    userName: string;
    email: string;
    avatarDataUrl: string | null;
  }) => void;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onPasswordChanged: () => void;
  onLogOut: () => void;
  onDeleteAccount: () => void;
}

const THEME_LABELS: Record<ThemePreference, string> = {
  light: 'Light Mode',
  dark: 'Dark Mode',
  system: 'System Default',
};

export function SettingsPage({
  userName,
  settings,
  onBack,
  onUpdateProfile,
  onUpdateSettings,
  onPasswordChanged,
  onLogOut,
  onDeleteAccount,
}: SettingsPageProps) {
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isThemeSheetOpen, setIsThemeSheetOpen] = useState(false);
  const [isStudySheetOpen, setIsStudySheetOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const defaultGameTitle =
    LEARN_GAMES.find((g) => g.id === settings.studyPreferences.defaultGameId)?.title ??
    'Flashcard Review';

  const updateNotification = (
    key: keyof AppSettings['notifications'],
    value: boolean,
  ) => {
    onUpdateSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value },
    }));
  };

  const updateStudyPref = <K extends keyof AppSettings['studyPreferences']>(
    key: K,
    value: AppSettings['studyPreferences'][K],
  ) => {
    onUpdateSettings((prev) => ({
      ...prev,
      studyPreferences: { ...prev.studyPreferences, [key]: value },
    }));
  };

  return (
    <div className="min-h-screen bg-green-1 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <main className="mx-auto w-full max-w-3xl px-4 pt-5 sm:px-6 sm:pt-8 space-y-6">
        {/* Header */}
        <header className="flex items-center gap-3">
          <IconButton
            icon={<ChevronLeft className="w-5 h-5 stroke-[2.5]" />}
            label="Back to profile"
            variant="soft"
            size="md"
            onClick={onBack}
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-ink-primary tracking-tight">
              Settings
            </h1>
            <p className="text-xs font-semibold text-ink-secondary">
              Manage your account, appearance, and study preferences
            </p>
          </div>
        </header>

        {/* A. Account Settings */}
        <SettingsSection title="Account Settings">
          <SettingsRow
            icon={
              settings.avatarDataUrl ? (
                <img
                  src={settings.avatarDataUrl}
                  alt={userName}
                  className="h-9 w-9 rounded-xl object-cover"
                />
              ) : (
                <User className="w-4 h-4" />
              )
            }
            title="Edit Profile & Photo"
            description={`${userName} · ${settings.email}`}
            onClick={() => setIsEditProfileOpen(true)}
          />
          <SettingsRow
            icon={<KeyRound className="w-4 h-4" />}
            title="Change Password"
            description="Update your account password"
            onClick={() => setIsChangePasswordOpen(true)}
          />
          <SettingsRow
            icon={<LogOut className="w-4 h-4" />}
            title="Log Out"
            description="Sign out of your account on this device"
            onClick={() => setIsLogoutConfirmOpen(true)}
          />
          <SettingsRow
            icon={<Trash2 className="w-4 h-4" />}
            title="Delete Account"
            description="Permanently delete your account and local data"
            tone="danger"
            onClick={() => setIsDeleteConfirmOpen(true)}
          />
        </SettingsSection>

        {/* B. Appearance */}
        <SettingsSection title="Appearance">
          <SettingsRow
            icon={<Palette className="w-4 h-4" />}
            title="Theme"
            description="Light Mode, Dark Mode, or System Default"
            valueLabel={THEME_LABELS[settings.theme]}
            onClick={() => setIsThemeSheetOpen(true)}
          />
        </SettingsSection>

        {/* C. Notifications */}
        <SettingsSection title="Notifications">
          <SettingsToggleRow
            icon={<Bell className="w-4 h-4" />}
            title="Study Reminders"
            description="Gentle daily nudges to review due cards"
            checked={settings.notifications.studyReminders}
            onChange={(v) => updateNotification('studyReminders', v)}
          />
          <SettingsToggleRow
            icon={<CalendarClock className="w-4 h-4" />}
            title="Scheduled Study Plans"
            description="Alerts before your scheduled review times"
            checked={settings.notifications.scheduleReminders}
            onChange={(v) => updateNotification('scheduleReminders', v)}
          />
          <SettingsToggleRow
            icon={<Target className="w-4 h-4" />}
            title="Daily Learning Goals"
            description="Progress updates when you reach your daily goal"
            checked={settings.notifications.dailyGoals}
            onChange={(v) => updateNotification('dailyGoals', v)}
          />
          <SettingsToggleRow
            icon={<CircleDollarSign className="w-4 h-4" />}
            title="Coin Reward Notifications"
            description="Show toast alerts when you earn coins"
            checked={settings.notifications.coinRewards}
            onChange={(v) => updateNotification('coinRewards', v)}
          />
          <SettingsToggleRow
            icon={<Trophy className="w-4 h-4" />}
            title="Game & Achievements"
            description="Celebrate new streaks and high scores"
            checked={settings.notifications.gameAchievements}
            onChange={(v) => updateNotification('gameAchievements', v)}
          />
          <SettingsToggleRow
            icon={<Megaphone className="w-4 h-4" />}
            title="General App Announcements"
            description="New game modes and product updates"
            checked={settings.notifications.announcements}
            onChange={(v) => updateNotification('announcements', v)}
          />
        </SettingsSection>

        {/* D. Study Preferences */}
        <SettingsSection title="Study Preferences">
          <SettingsRow
            icon={<Gamepad2 className="w-4 h-4" />}
            title="Default Study Mode"
            description="Preferred game when starting a session"
            valueLabel={defaultGameTitle}
            onClick={() => setIsStudySheetOpen(true)}
          />
          <SettingsRow
            icon={<Target className="w-4 h-4" />}
            title="Daily Study Goal"
            description="Target number of cards to review per day"
            valueLabel={`${settings.studyPreferences.dailyGoalTarget} cards`}
            onClick={() => setIsStudySheetOpen(true)}
          />
          <SettingsToggleRow
            icon={<Shuffle className="w-4 h-4" />}
            title="Shuffle Cards by Default"
            description="Randomize card order in review sessions"
            checked={settings.studyPreferences.shuffleByDefault}
            onChange={(v) => updateStudyPref('shuffleByDefault', v)}
          />
          <SettingsToggleRow
            icon={<Volume2 className="w-4 h-4" />}
            title="Sound Effects"
            description="Play audio cues during gameplay"
            checked={settings.studyPreferences.soundEffects}
            onChange={(v) => updateStudyPref('soundEffects', v)}
          />
          <SettingsToggleRow
            icon={<Sparkles className="w-4 h-4" />}
            title="Game Animations"
            description="Enable smooth card transitions and motion"
            checked={settings.studyPreferences.gameAnimations}
            onChange={(v) => updateStudyPref('gameAnimations', v)}
          />
          <SettingsToggleRow
            icon={<Smartphone className="w-4 h-4" />}
            title="Haptic Feedback"
            description="Subtle vibration on supported mobile devices"
            checked={settings.studyPreferences.hapticFeedback}
            onChange={(v) => updateStudyPref('hapticFeedback', v)}
          />
        </SettingsSection>

        {/* E. Privacy and Security */}
        <SettingsSection title="Privacy & Security">
          <SettingsRow
            icon={<Shield className="w-4 h-4" />}
            title="Account Security"
            description="Change password and protect your account"
            onClick={() => setIsChangePasswordOpen(true)}
          />
          <SettingsRow
            icon={<FileText className="w-4 h-4" />}
            title="Privacy Policy"
            description="How Aralcade handles your study data"
            onClick={() => setLegalDoc('privacy')}
          />
          <SettingsRow
            icon={<FileText className="w-4 h-4" />}
            title="Terms & Conditions"
            description="Usage terms and virtual coin guidelines"
            onClick={() => setLegalDoc('terms')}
          />
          <SettingsRow
            icon={<Trash2 className="w-4 h-4" />}
            title="Delete Account"
            description="Remove account and clear saved preferences"
            tone="danger"
            onClick={() => setIsDeleteConfirmOpen(true)}
          />
        </SettingsSection>

        {/* F. About */}
        <SettingsSection title="About">
          <div className="p-5 flex flex-col items-center text-center gap-2">
            <AralcadeLogo
              variant="horizontal"
              tone={settings.theme === 'dark' ? 'dark' : 'light'}
              size="md"
            />
            <span className="text-xs font-extrabold uppercase tracking-wider text-green-7">
              Version 1.0.0
            </span>
            <p className="text-xs sm:text-sm font-medium text-ink-secondary max-w-md leading-relaxed">
              Aralcade turns your notes and flashcards into bite-sized arcade games so studying
              feels engaging, consistent, and rewarding.
            </p>
          </div>
          <SettingsRow
            icon={<Users className="w-4 h-4" />}
            title="Credits & Developers"
            description="Built by the Aralcade Team with React, TypeScript & Tailwind CSS"
          />
          <SettingsRow
            icon={<Mail className="w-4 h-4" />}
            title="Contact & Support"
            description="support@aralcade.app"
          />
        </SettingsSection>
      </main>

      {/* Modals & Sheets */}
      <EditProfileSheet
        key={`profile-${userName}-${settings.email}-${isEditProfileOpen}`}
        isOpen={isEditProfileOpen}
        userName={userName}
        email={settings.email}
        avatarDataUrl={settings.avatarDataUrl}
        onClose={() => setIsEditProfileOpen(false)}
        onSave={onUpdateProfile}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={onPasswordChanged}
      />

      <ThemeSelectorSheet
        isOpen={isThemeSheetOpen}
        currentTheme={settings.theme}
        onClose={() => setIsThemeSheetOpen(false)}
        onSelectTheme={(theme) => onUpdateSettings((prev) => ({ ...prev, theme }))}
      />

      <StudyPreferencesSheet
        isOpen={isStudySheetOpen}
        defaultGameId={settings.studyPreferences.defaultGameId}
        dailyGoalTarget={settings.studyPreferences.dailyGoalTarget}
        onClose={() => setIsStudySheetOpen(false)}
        onChangeDefaultGame={(id) => updateStudyPref('defaultGameId', id)}
        onChangeDailyGoal={(target) => updateStudyPref('dailyGoalTarget', target)}
      />

      <LegalDocModal docType={legalDoc} onClose={() => setLegalDoc(null)} />

      {/* Log Out Confirmation Modal */}
      <Modal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        title="Log Out?"
        subtitle="Your saved study progress and unlocked games will stay on this device."
      >
        <div className="flex items-center gap-2.5 pt-1">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => setIsLogoutConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => {
              setIsLogoutConfirmOpen(false);
              onLogOut();
            }}
          >
            Log Out
          </Button>
        </div>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <DeleteAccountModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirmDelete={() => {
          setIsDeleteConfirmOpen(false);
          onDeleteAccount();
        }}
      />
    </div>
  );
}
