import React, { createContext, useContext, useState, ReactNode } from 'react';
import { fetchSiteContent } from '../services/siteContentService';

type SiteContent = {
  slug: string;
  title?: string;
  content?: string;
  content_type?: string;
  updated_at?: string;
};

type SiteContentContextType = {
  contents: Record<string, SiteContent>;
  getContent: (slug: string) => Promise<SiteContent | null>;
};

const SiteContentContext = createContext<SiteContentContextType | undefined>(undefined);

export const SiteContentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contents, setContents] = useState<Record<string, SiteContent>>({});

  const getContent = async (slug: string) => {
    if (contents[slug]) return contents[slug];
    try {
      const data = await fetchSiteContent(slug);
      setContents(prev => ({ ...prev, [slug]: data }));
      return data;
    } catch (err) {
      console.error('Failed to load site content', slug, err);
      return null;
    }
  };

  return (
    <SiteContentContext.Provider value={{ contents, getContent }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}

export default SiteContentContext;
