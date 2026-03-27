# Roleplay AI Chat

## Current State
New project. Empty backend actor, no frontend code yet.

## Requested Changes (Diff)

### Add
- Landing/home page with premium dark hero section, app tagline, CTA buttons
- Character creation form: name, avatar color, personality traits, backstory, appearance, speaking style fields
- Character library/gallery: grid of character cards with name, avatar, brief description, "Chat" button
- Chat interface: message bubbles, character persona header, in-character AI responses via HTTP outcall
- Pre-made sample characters (5-6 defaults seeded in frontend)
- Local character management: save, edit, delete characters stored in backend
- Navigation between pages: Home, Characters, Create, Chat

### Modify
- Backend: add character CRUD operations

### Remove
- Nothing

## Implementation Plan
1. Backend: Character type with id, name, description, personality, backstory, appearance, speakingStyle, avatarColor, isDefault. CRUD endpoints: createCharacter, getCharacters, updateCharacter, deleteCharacter.
2. Backend: sendMessage endpoint that takes characterId + message history, calls HTTP outcall to an AI API (OpenAI-compatible) to generate in-character response.
3. Frontend: App shell with dark theme, routing between Home / Characters / Create / Chat pages.
4. Frontend: Landing page - hero section with tagline, feature highlights, CTA to browse characters.
5. Frontend: Character gallery - grid of cards, each showing avatar circle, name, short description, Chat / Edit / Delete actions.
6. Frontend: Character creation form - multi-field form with preview.
7. Frontend: Chat view - selected character header, scrollable message history, input bar, AI response loading states.
8. Seed 5 pre-made characters in frontend constants.
