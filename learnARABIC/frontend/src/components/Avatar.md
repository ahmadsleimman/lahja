# Avatar Component Documentation

## Overview
The Avatar component is a centralized, initials-based solution for displaying beautiful user avatars throughout the Learn Arabic application. It generates colorful, gradient backgrounds with user initials, providing consistent and attractive user representation without requiring photo uploads.

## Features
- **Multiple Sizes**: xs, sm, md, lg, xl, 2xl
- **Initials Generation**: Smart first/last name initials extraction
- **Gradient Backgrounds**: 8 beautiful color combinations
- **Online Status**: Optional green/gray indicator
- **Tooltips**: Hover information
- **Clickable Links**: Navigate to profile pages
- **Responsive Design**: Adapts to different screen sizes
- **Loading States**: Animation while loading
- **Custom Styling**: Border styles, shapes, and hover effects
- **No Photo Upload**: Simple, clean initials-only system

## Basic Usage

```tsx
import Avatar from '../components/Avatar';

// Simple avatar with user data
<Avatar user={user} />

// Clickable avatar with tooltip
<Avatar 
  user={user} 
  clickable={true} 
  showTooltip={true} 
/>

// Large avatar with online status
<Avatar 
  user={user} 
  size="xl" 
  showOnlineStatus={true} 
  isOnline={true} 
/>
```

## Props Reference

### Required Props
- `user`: AvatarUser | null - User object containing avatar data

### Optional Props
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' (default: 'md')
- `clickable`: boolean (default: false)
- `linkTo`: string (default: '/profile')
- `showTooltip`: boolean (default: false)
- `showOnlineStatus`: boolean (default: false)
- `isOnline`: boolean (default: false)
- `className`: string (default: '')
// Removed - using initials-only system
// Removed - using initials-only system
- `loading`: boolean (default: false)
- `border`: 'none' | 'thin' | 'thick' | 'glow' (default: 'thin')
- `shape`: 'circle' | 'rounded' | 'square' (default: 'circle')

### AvatarUser Interface
```tsx
interface AvatarUser {
  id?: number | string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  email?: string;
}
```

## Size Reference
- **xs**: 24px (w-6 h-6) - Small icons, compact lists
- **sm**: 32px (w-8 h-8) - Navigation bar, chat messages
- **md**: 40px (w-10 h-10) - Dashboard widgets, cards
- **lg**: 64px (w-16 h-16) - Tutor cards, booking pages
- **xl**: 96px (w-24 h-24) - Profile headers
- **2xl**: 128px (w-32 h-32) - Profile pages, settings

## Common Use Cases

### Navigation Bar
```tsx
<Avatar 
  user={user} 
  size="sm" 
  showTooltip={false}
  border="thin"
/>
```

### Chat Messages
```tsx
<Avatar
  user={message.sender}
  size="sm"
  border="thin"
  className="border-teal-200"
/>
```

### Profile Page
```tsx
<Avatar
  user={profile}
  size="2xl"
  className="mx-auto"
  border="thick"
  clickable={true}
/>
```

### Tutor Cards
```tsx
<Avatar
  user={tutor}
  size="lg"
  fallbackSrc="/api/placeholder/48/48"
  fallbackType="image"
  showTooltip={true}
/>
```

### Dashboard Lists
```tsx
<Avatar
  user={{ 
    full_name: session.tutorName,
    first_name: session.tutorName.split(' ')[0],
    last_name: session.tutorName.split(' ')[1]
  }}
  size="md"
  fallbackType="initials"
/>
```

## Styling Classes
The component includes several pre-defined CSS classes for consistent styling:

- `.avatar-gradient-*`: Various gradient backgrounds
- `.avatar-hover-glow`: Hover effect with glow
- `.avatar-online-indicator`: Green online status
- `.avatar-offline-indicator`: Gray offline status

## Error Handling
The Avatar component gracefully handles:
- Missing user data (shows 'U' fallback)
- Broken image URLs (falls back to initials)
- Network failures (loading states)
- Invalid user objects (defensive fallbacks)

## Accessibility
- Proper alt text for screen readers
- Keyboard navigation support for clickable avatars
- High contrast colors for online status
- Semantic HTML structure

## Migration from ProfilePhoto
The Avatar component replaces the old ProfilePhoto component with enhanced features:

**Old:**
```tsx
<ProfilePhoto 
  user={user}
  size="md"
  clickable={true}
  showTooltip={true}
/>
```

**New:**
```tsx
<Avatar 
  user={user}
  size="md"
  clickable={true}
  showTooltip={true}
/>
```

## Performance Notes
- Images are lazy-loaded by the browser
- Fallback generation is memoized
- No re-renders on size changes
- Efficient gradient color selection algorithm

## Browser Support
- Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- IE11 support with polyfills
- Mobile browsers (iOS 12+, Android 8+)