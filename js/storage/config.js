// Central Configuration and Default State for Cyberpunk iHomepage
export const CONFIG_VERSION = 1;

export const DEFAULT_CONFIG = {
  version: CONFIG_VERSION,
  appearance: {
    theme: 'cyber-neon', // 'cyber-neon' | 'tokyo-midnight' | 'matrix-grid' | 'obsidian-glass' | 'synthwave-sunset' | 'frost-white'
    wallpaper: 'cyber-aurora', // 'cyber-aurora' | 'tokyo-neon' | 'matrix-code' | 'synth-sunset' | 'deep-abyss' | 'custom'
    customWallpaperUrl: '',
    wallpaperBlur: 0,
    wallpaperBrightness: 100,
    wallpaperContrast: 100,
    glassOpacity: 65,
    glassBlur: 24,
    accentGlow: true
  },
  layout: {
    showSearch: true,
    searchEngine: 'google', // 'google' | 'brave' | 'duckduckgo' | 'bing'
    openInNewTab: true,
    enableMultiPages: false,
    activePage: 0,
    totalPages: 1,
    clockFormat: '12h', // '12h' | '24h'
    tempUnit: 'F', // 'F' | 'C'
    city: 'Rajshahi'
  },
  widgets: [
    {
      id: 'weather-widget-1',
      type: 'weather',
      page: 0,
      order: 0,
      enabled: true,
      size: 'medium',
      settings: {
        city: 'Rajshahi',
        temp: '91°',
        condition: 'Cloudy',
        high: '91°',
        low: '79°',
        tempUnit: 'F'
      }
    },
    {
      id: 'calendar-widget-1',
      type: 'calendar',
      page: 0,
      order: 1,
      enabled: true,
      size: 'medium',
      settings: {}
    },
    {
      id: 'website-center-widget-1',
      type: 'websiteCenter',
      page: 0,
      order: 2,
      enabled: true,
      size: 'wide',
      settings: {
        title: 'Website Center',
        activeTab: 'Website',
        tabs: [
          {
            name: 'Website',
            links: [
              { name: 'Marble', url: 'https://marble.io', icon: 'defaultWeb' },
              { name: 'Google Earth', url: 'https://earth.google.com', icon: 'google' },
              { name: 'Bluesky', url: 'https://bsky.app', icon: 'twitter' },
              { name: 'eBay', url: 'https://ebay.com', icon: 'ebay' },
              { name: 'Microsculpture', url: 'https://microsculpture.net', icon: 'defaultWeb' },
              { name: 'Lemmy', url: 'https://lemmy.world', icon: 'reddit' },
              { name: 'Universal LPC', url: 'https://universal-lpc.com', icon: 'defaultWeb' },
              { name: 'Google Labs', url: 'https://labs.google', icon: 'google' },
              { name: 'ChatGPT Images', url: 'https://chatgpt.com', icon: 'chatgpt' },
              { name: 'getdesign.md', url: 'https://getdesign.md', icon: 'defaultWeb' },
              { name: 'Claude Design', url: 'https://claude.ai', icon: 'gemini' },
              { name: 'Figma Weave', url: 'https://figma.com', icon: 'figma' }
            ]
          },
          {
            name: 'Work',
            links: [
              { name: 'GitHub', url: 'https://github.com', icon: 'github' },
              { name: 'Notion', url: 'https://notion.so', icon: 'notion' },
              { name: 'Google Docs', url: 'https://docs.google.com', icon: 'google' },
              { name: 'Slack', url: 'https://slack.com', icon: 'defaultWeb' },
              { name: 'Figma', url: 'https://figma.com', icon: 'figma' },
              { name: 'Trello', url: 'https://trello.com', icon: 'defaultWeb' },
              { name: 'LinkedIn', url: 'https://linkedin.com', icon: 'defaultWeb' }
            ]
          },
          {
            name: 'Entertainment',
            links: [
              { name: 'YouTube', url: 'https://youtube.com', icon: 'youtube' },
              { name: 'Netflix', url: 'https://netflix.com', icon: 'netflix' },
              { name: 'Twitch', url: 'https://twitch.tv', icon: 'twitch' },
              { name: 'Spotify', url: 'https://spotify.com', icon: 'spotify' },
              { name: 'Reddit', url: 'https://reddit.com', icon: 'reddit' }
            ]
          },
          {
            name: 'AI',
            links: [
              { name: 'ChatGPT', url: 'https://chatgpt.com', icon: 'chatgpt' },
              { name: 'Claude', url: 'https://claude.ai', icon: 'gemini' },
              { name: 'Gemini', url: 'https://gemini.google.com', icon: 'gemini' },
              { name: 'Perplexity', url: 'https://perplexity.ai', icon: 'search' },
              { name: 'Midjourney', url: 'https://midjourney.com', icon: 'defaultWeb' }
            ]
          },
          {
            name: 'Cyber',
            links: []
          }
        ]
      }
    },
    // Page 2 Widgets (Reference Screenshot 2)
    {
      id: 'entertainment-widget-2',
      type: 'websiteCenter',
      page: 1,
      order: 0,
      enabled: true,
      size: 'wide',
      settings: {
        title: 'Entertainment',
        activeTab: 'Featured',
        tabs: [
          {
            name: 'Featured',
            links: [
              { name: 'YouTube', url: 'https://youtube.com', icon: 'youtube' },
              { name: 'YouTube Music', url: 'https://music.youtube.com', icon: 'youtube' },
              { name: 'YouTube Shorts', url: 'https://youtube.com/shorts', icon: 'youtube' },
              { name: 'Facebook', url: 'https://facebook.com', icon: 'facebook' },
              { name: 'Facebook Reel', url: 'https://facebook.com/reels', icon: 'facebook' },
              { name: 'Instagram', url: 'https://instagram.com', icon: 'instagram' },
              { name: 'Instagram Reels', url: 'https://instagram.com/reels', icon: 'instagram' },
              { name: 'TikTok', url: 'https://tiktok.com', icon: 'tiktok' },
              { name: 'TikTok Explore', url: 'https://tiktok.com/explore', icon: 'tiktok' },
              { name: 'Netflix', url: 'https://netflix.com', icon: 'netflix' },
              { name: 'HBO', url: 'https://max.com', icon: 'defaultWeb' },
              { name: 'Apple TV+', url: 'https://tv.apple.com', icon: 'apple' },
              { name: 'Twitch', url: 'https://twitch.tv', icon: 'twitch' },
              { name: 'Reddit', url: 'https://reddit.com', icon: 'reddit' }
            ]
          },
          {
            name: 'Film & TV',
            links: [
              { name: 'Netflix', url: 'https://netflix.com', icon: 'netflix' },
              { name: 'HBO Max', url: 'https://max.com', icon: 'defaultWeb' },
              { name: 'Apple TV+', url: 'https://tv.apple.com', icon: 'apple' },
              { name: 'Disney+', url: 'https://disneyplus.com', icon: 'defaultWeb' }
            ]
          },
          {
            name: 'Video',
            links: [
              { name: 'YouTube', url: 'https://youtube.com', icon: 'youtube' },
              { name: 'Twitch', url: 'https://twitch.tv', icon: 'twitch' },
              { name: 'Vimeo', url: 'https://vimeo.com', icon: 'defaultWeb' }
            ]
          }
        ]
      }
    },
    {
      id: 'ai-hub-widget-2',
      type: 'websiteCenter',
      page: 1,
      order: 1,
      enabled: true,
      size: 'wide',
      settings: {
        title: 'AI',
        activeTab: 'Featured',
        tabs: [
          {
            name: 'Featured',
            links: [
              { name: 'Gemini', url: 'https://gemini.google.com', icon: 'gemini' },
              { name: 'ChatGPT', url: 'https://chatgpt.com', icon: 'chatgpt' },
              { name: 'Grok', url: 'https://x.ai', icon: 'twitter' },
              { name: 'Google AI Studio', url: 'https://aistudio.google.com', icon: 'google' },
              { name: 'Meta AI', url: 'https://meta.ai', icon: 'facebook' },
              { name: 'Claude', url: 'https://claude.ai', icon: 'gemini' },
              { name: 'Sora', url: 'https://sora.com', icon: 'chatgpt' },
              { name: 'DeepSeek', url: 'https://chat.deepseek.com', icon: 'defaultWeb' },
              { name: 'Midjourney', url: 'https://midjourney.com', icon: 'defaultWeb' },
              { name: 'Canva AI', url: 'https://canva.com', icon: 'defaultWeb' },
              { name: 'Notion AI', url: 'https://notion.so', icon: 'notion' }
            ]
          },
          {
            name: 'AI Image Generator',
            links: [
              { name: 'Midjourney', url: 'https://midjourney.com', icon: 'defaultWeb' },
              { name: 'DALL-E', url: 'https://chatgpt.com', icon: 'chatgpt' },
              { name: 'Stable Diffusion', url: 'https://stability.ai', icon: 'defaultWeb' }
            ]
          },
          {
            name: 'AI Video Generator',
            links: [
              { name: 'Sora', url: 'https://sora.com', icon: 'chatgpt' },
              { name: 'Runway', url: 'https://runwayml.com', icon: 'defaultWeb' },
              { name: 'Luma Dream Machine', url: 'https://lumalabs.ai', icon: 'defaultWeb' }
            ]
          }
        ]
      }
    },
    {
      id: 'work-widget-2',
      type: 'websiteCenter',
      page: 1,
      order: 2,
      enabled: true,
      size: 'wide',
      settings: {
        title: 'Work',
        activeTab: 'Featured',
        tabs: [
          {
            name: 'Featured',
            links: [
              { name: 'LinkedIn', url: 'https://linkedin.com', icon: 'defaultWeb' },
              { name: 'Notion', url: 'https://notion.so', icon: 'notion' },
              { name: 'Trello', url: 'https://trello.com', icon: 'defaultWeb' },
              { name: 'Word', url: 'https://office.com', icon: 'defaultWeb' },
              { name: 'Excel', url: 'https://office.com', icon: 'defaultWeb' },
              { name: 'Google Docs', url: 'https://docs.google.com', icon: 'google' },
              { name: 'Slack', url: 'https://slack.com', icon: 'defaultWeb' },
              { name: 'Teams', url: 'https://teams.microsoft.com', icon: 'defaultWeb' },
              { name: 'Asana', url: 'https://asana.com', icon: 'defaultWeb' },
              { name: 'Figma', url: 'https://figma.com', icon: 'figma' },
              { name: 'Miro', url: 'https://miro.com', icon: 'defaultWeb' },
              { name: 'Monday', url: 'https://monday.com', icon: 'defaultWeb' }
            ]
          },
          {
            name: 'Google',
            links: [
              { name: 'Gmail', url: 'https://mail.google.com', icon: 'gmail' },
              { name: 'Drive', url: 'https://drive.google.com', icon: 'google' },
              { name: 'Calendar', url: 'https://calendar.google.com', icon: 'calendar' }
            ]
          },
          {
            name: 'Microsoft',
            links: [
              { name: 'Outlook', url: 'https://outlook.live.com', icon: 'defaultWeb' },
              { name: 'Teams', url: 'https://teams.microsoft.com', icon: 'defaultWeb' },
              { name: 'OneDrive', url: 'https://onedrive.live.com', icon: 'defaultWeb' }
            ]
          }
        ]
      }
    }
  ],
  folders: [
    {
      id: 'folder-apple',
      name: 'Apple',
      icon: 'apple',
      page: 0,
      order: 11
    }
  ],
  websites: [
    // Page 0 Shortcuts (Screenshot 1)
    { id: 'web-yt', name: 'YouTube', url: 'https://youtube.com', icon: 'youtube', folderId: null, page: 0, order: 0 },
    { id: 'web-chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', icon: 'chatgpt', folderId: null, page: 0, order: 1 },
    { id: 'web-gemini', name: 'Gemini', url: 'https://gemini.google.com', icon: 'gemini', folderId: null, page: 0, order: 2 },
    { id: 'web-gmail', name: 'Gmail', url: 'https://mail.google.com', icon: 'gmail', folderId: null, page: 0, order: 3 },

    { id: 'web-fb', name: 'Facebook', url: 'https://facebook.com', icon: 'facebook', folderId: null, page: 0, order: 4 },
    { id: 'web-insta', name: 'Instagram', url: 'https://instagram.com', icon: 'instagram', folderId: null, page: 0, order: 5 },
    { id: 'web-wa', name: 'WhatsApp', url: 'https://web.whatsapp.com', icon: 'whatsapp', folderId: null, page: 0, order: 6 },
    { id: 'web-tiktok', name: 'TikTok', url: 'https://tiktok.com', icon: 'tiktok', folderId: null, page: 0, order: 7 },

    { id: 'web-x', name: 'X', url: 'https://x.com', icon: 'twitter', folderId: null, page: 0, order: 8 },
    { id: 'web-netflix', name: 'Netflix', url: 'https://netflix.com', icon: 'netflix', folderId: null, page: 0, order: 9 },
    { id: 'web-ebay', name: 'eBay', url: 'https://ebay.com', icon: 'ebay', folderId: null, page: 0, order: 10 },

    // Inside Apple Folder (Screenshot 11)
    { id: 'web-apple-tv', name: 'Apple TV+', url: 'https://tv.apple.com', icon: 'apple', folderId: 'folder-apple', page: 0, order: 0 },
    { id: 'web-apple-music', name: 'Apple Music', url: 'https://music.apple.com', icon: 'apple', folderId: 'folder-apple', page: 0, order: 1 },
    { id: 'web-apple-icloud', name: 'iCloud', url: 'https://icloud.com', icon: 'apple', folderId: 'folder-apple', page: 0, order: 2 },
    { id: 'web-apple-store', name: 'Apple Store', url: 'https://apple.com', icon: 'apple', folderId: 'folder-apple', page: 0, order: 3 },

    // Apps appearing on desktop
    { id: 'app-desktop-bookmarks', name: 'Bookmarks', url: 'app:bookmarks', icon: 'bookmarks', folderId: null, page: 0, order: 12, isApp: true }
  ],
  apps: [
    { id: 'app-website-store', name: 'Website Store', description: 'Browse and add various useful websites.', icon: 'store', enabled: false },
    { id: 'app-bookmarks', name: 'Bookmarks', description: 'Browser bookmarks stored safely in your local browser.', icon: 'bookmarks', enabled: true },
    { id: 'app-search', name: 'Search', description: 'Multiple search engines for more convenient searching.', icon: 'search', enabled: false },
    { id: 'app-weather', name: 'Weather', description: 'Conveniently check detailed weather information.', icon: 'weather', enabled: true },
    { id: 'app-translator', name: 'Translator', description: 'Quick text translation supporting multiple languages.', icon: 'translator', enabled: false },
    { id: 'app-calculator', name: 'Calculator', description: 'Basic and scientific glassmorphic calculator.', icon: 'calculator', enabled: false },
    { id: 'app-calendar', name: 'Calendar', description: 'Conveniently check calendar and event schedule.', icon: 'calendar', enabled: true },
    { id: 'app-minimalist-clock', name: 'Minimalist Clock', description: 'Immersive full-screen neon clock with customizable styles.', icon: 'clock', enabled: false },
    { id: 'app-history', name: 'History', description: 'Quick access to recently opened links and history.', icon: 'history', enabled: false },
    { id: 'app-sci-calc', name: 'Scientific Calculator', description: 'Supports advanced mathematical and scientific calculations.', icon: 'scientificCalculator', enabled: false },
    { id: 'app-world-clock', name: 'World Clock', description: 'View current time around the world across timezones.', icon: 'worldClock', enabled: false },
    { id: 'app-reading-list', name: 'Reading List', description: 'Save articles or websites you want to read for later.', icon: 'readingList', enabled: false },
    { id: 'app-wallpapers', name: 'Wallpapers', description: 'HD cyberpunk and glassmorphic wallpaper manager.', icon: 'wallpapers', enabled: false },
    { id: 'app-widgets', name: 'Widgets', description: 'Widget center and desktop customizer.', icon: 'widgets', enabled: false },
    { id: 'app-settings', name: 'Settings', description: 'Configure system, search, and backup preferences.', icon: 'settings', enabled: false }
  ]
};
