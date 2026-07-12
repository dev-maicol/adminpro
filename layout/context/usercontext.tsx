'use client';
import React, { createContext, useContext } from 'react';
import type { Profile } from '@/types/database';

interface UserContextValue {
    profile: Profile;
}

const UserContext = createContext<UserContextValue>({} as UserContextValue);

export const UserProvider = ({ profile, children }: { profile: Profile; children: React.ReactNode }) => {
    return <UserContext.Provider value={{ profile }}>{children}</UserContext.Provider>;
};

export const useUser = () => useContext(UserContext);
