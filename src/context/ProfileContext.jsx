import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const ProfileContext = createContext(null);

const defaultProfile = {
  id: null,
  user_name: '',
  quit_date: null,
  cigarettes_per_day: 0,
  price_per_pack: 0,
  cigarettes_per_pack: 20,
};

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [isSetup, setIsSetup] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('quit_profiles')
        .select('*')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is expected for new users
        console.error('Error loading profile:', error);
      }

      if (data) {
        setProfile(data);
        setIsSetup(true);
      } else {
        setProfile(defaultProfile);
        setIsSetup(false);
      }
    } catch (err) {
      console.error('Unexpected error loading profile:', err);
      setProfile(defaultProfile);
      setIsSetup(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const saveProfile = useCallback(async (data) => {
    setLoading(true);
    try {
      if (profile.id) {
        // Update existing profile
        const { data: updated, error } = await supabase
          .from('quit_profiles')
          .update({
            user_name: data.user_name,
            quit_date: data.quit_date,
            cigarettes_per_day: data.cigarettes_per_day,
            price_per_pack: data.price_per_pack,
            cigarettes_per_pack: data.cigarettes_per_pack,
          })
          .eq('id', profile.id)
          .select()
          .single();

        if (error) {
          console.error('Error updating profile:', error);
          return { error };
        }

        setProfile(updated);
        setIsSetup(true);
        return { data: updated };
      } else {
        // Insert new profile
        const { data: inserted, error } = await supabase
          .from('quit_profiles')
          .insert({
            user_name: data.user_name,
            quit_date: data.quit_date,
            cigarettes_per_day: data.cigarettes_per_day,
            price_per_pack: data.price_per_pack,
            cigarettes_per_pack: data.cigarettes_per_pack,
          })
          .select()
          .single();

        if (error) {
          console.error('Error inserting profile:', error);
          return { error };
        }

        setProfile(inserted);
        setIsSetup(true);
        return { data: inserted };
      }
    } catch (err) {
      console.error('Unexpected error saving profile:', err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  }, [profile.id]);

  const resetProfile = useCallback(async () => {
    setLoading(true);
    try {
      if (profile.id) {
        const { error } = await supabase
          .from('quit_profiles')
          .delete()
          .eq('id', profile.id);

        if (error) {
          console.error('Error deleting profile:', error);
          return { error };
        }
      }

      setProfile(defaultProfile);
      setIsSetup(false);
      return { success: true };
    } catch (err) {
      console.error('Unexpected error resetting profile:', err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  }, [profile.id]);

  const value = {
    profile,
    loading,
    isSetup,
    saveProfile,
    loadProfile,
    resetProfile,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
