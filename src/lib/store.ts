"use client"

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  rel: string;
}

export interface Activity {
  id: string;
  type: 'sos' | 'loc' | 'call' | 'add';
  title: string;
  desc: string;
  time: string;
}

export const getStoredContacts = (): Contact[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('sh_contacts');
  return stored ? JSON.parse(stored) : [];
};

export const saveContacts = (contacts: Contact[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('sh_contacts', JSON.stringify(contacts));
};

export const getStoredHistory = (): Activity[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('sh_history');
  return stored ? JSON.parse(stored) : [];
};

export const addActivity = (activity: Omit<Activity, 'id' | 'time'>) => {
  if (typeof window === 'undefined') return;
  const history = getStoredHistory();
  const newActivity: Activity = {
    ...activity,
    id: Date.now().toString(),
    time: new Date().toLocaleString(),
  };
  localStorage.setItem('sh_history', JSON.stringify([newActivity, ...history].slice(0, 50)));
};
