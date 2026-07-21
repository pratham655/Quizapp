import React, { useState } from "react";
import { X, Check, Award } from "lucide-react";
import { UserProfile } from "../types";

interface EditProfileModalProps {
  profile: UserProfile;
  onSave: (name: string, avatar: string) => void;
  onClose: () => void;
}

const AVATARS = ["🎓", "💻", "🚀", "🤖", "💼", "🎨", "🧪", "⚡", "🧠", "🦸", "🧬", "🧘"];

export default function EditProfileModal({ profile, onSave, onClose }: EditProfileModalProps) {
  const [name, setName] = useState<string>(profile.name);
  const [avatar, setAvatar] = useState<string>(profile.avatar);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim(), avatar);
    }
  };

  return (
    <div id="profile-modal-overlay" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 shadow-2xl relative text-left space-y-5">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="space-y-1">
          <h3 className="font-sans font-extrabold text-lg text-gray-950 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-violet-500" />
            <span>Customize Scholar Profile</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Personalize your credentials for division rankings and statistics tracking.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono block">
              Scholar Name
            </label>
            <input
              type="text"
              required
              maxLength={25}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Master Coder"
              className="w-full px-4 py-3 rounded-xl border border-gray-150 dark:border-gray-800 text-xs font-semibold bg-gray-50/50 dark:bg-gray-950/20 focus:outline-none focus:border-violet-500 dark:focus:border-violet-800 dark:text-white"
            />
          </div>

          {/* Avatar Selector */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono block">
              Select Avatar
            </label>
            <div className="grid grid-cols-6 gap-2.5">
              {AVATARS.map((emoji) => {
                const isSelected = avatar === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatar(emoji)}
                    className={`h-11 rounded-xl text-xl flex items-center justify-center transition-all border ${
                      isSelected
                        ? "bg-violet-50 dark:bg-violet-950/20 border-violet-500 shadow-md"
                        : "bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-850 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-3 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-violet-500/10"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
