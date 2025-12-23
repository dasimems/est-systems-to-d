# Architecture Decisions

This document explains the architectural choices made for this to-do app, with a focus on simplicity and maintainability for a small-scale application.

## Overview

This is a small to-do application built with React Native and Expo. The architecture prioritizes simplicity, developer experience, and maintainability over complex patterns that would be overkill for the app's scope.

## Core Principles

1. **Simplicity First**: Avoided over-engineering for a small app
2. **Developer Experience**: Choose tools that make development faster and more enjoyable
3. **Maintainability**: Structure code in a way that's easy to understand and modify
4. **Performance**: Use efficient libraries without unnecessary abstractions

## Technology Stack

### React Native + Expo

**Why**: Expo provides a streamlined development experience with minimal native configuration. For a small app, the convenience of Expo outweighs the need for custom native modules.

- Fast development cycle with hot reloading
- Built-in support for iOS, Android, and Web
- Easy deployment and updates
- Good ecosystem of pre-built modules

### TypeScript

**Why**: Type safety catches errors early and improves developer experience without significant overhead.

- Compile-time error detection
- Better IDE support and autocomplete
- Self-documenting code through types
- Minimal runtime overhead

## State Management: Zustand

**Why Zustand instead of Redux or Context API?**

For a small app with simple state requirements, Zustand provides the perfect balance:

- **Minimal boilerplate**: No providers, actions, or reducers needed
- **Simple API**: Direct state updates with `set()`
- **Built-in persistence**: Easy integration with storage
- **Small bundle size**: ~1KB vs Redux's larger footprint
- **TypeScript friendly**: Excellent type inference

**Example from our codebase**:
```typescript
const useTaskStore = create<TTaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      createTask: (task) => set((state) => ({
        tasks: [...state.tasks, newTask]
      }))
    }),
    { name: "task-storage", storage: zustandStorage }
  )
);
```

This is much simpler than Redux's action creators, reducers, and middleware setup, while still providing persistence and type safety.

## Storage: MMKV

**Why MMKV instead of AsyncStorage?**

- **Performance**: MMKV is 30-50x faster than AsyncStorage
- **Synchronous API**: No need for async/await in most cases
- **Small size**: Minimal overhead
- **Type-safe**: Works well with TypeScript

For a small app, this provides excellent performance without complexity.

## Styling: NativeWind (Tailwind CSS)

**Why Tailwind CSS instead of StyleSheet or styled-components?**

- **Rapid development**: Utility classes speed up UI development
- **Consistency**: Design system enforced through utilities
- **Small bundle**: Only used classes are included
- **Familiar**: Many developers know Tailwind
- **No runtime overhead**: Compiled to native styles

For a small app, this means faster UI iteration without learning a new styling system.

## Navigation: React Navigation

**Why React Navigation?**

- **Industry standard**: Most widely used React Native navigation library
- **Type-safe**: Excellent TypeScript support
- **Flexible**: Handles simple and complex navigation patterns
- **Well-maintained**: Active development and community

We use:
- **Native Stack Navigator**: For main app navigation (home ↔ add-task)
- **Material Top Tabs**: For task filtering (All, Pending, Completed)

This provides a clean navigation structure without overcomplicating the setup.

## Project Structure

```
src/
├── assets/          # Static assets (icons, styles)
├── components/      # Reusable UI components
├── hooks/           # Custom React hooks
├── navigation/      # Navigation setup
├── screens/         # Screen components (top-level views)
├── services/        # External integrations (AI API)
├── stores/          # State management (Zustand stores)
└── utils/           # Helper functions
```

**Why this structure?**

- **Flat and shallow**: Easy to find files without deep nesting
- **Feature-agnostic**: Components organized by type, not feature
- **Scalable enough**: Can grow without major restructuring
- **Clear separation**: Services, stores, and components are distinct

For a small app, this avoids the overhead of feature-based folders while keeping things organized.

## Path Aliases

We use TypeScript path aliases (`@/`, `@components/`, etc.) for:

- **Cleaner imports**: `@/components/button` instead of `../../../components/button`
- **Easier refactoring**: Move files without breaking imports
- **Better readability**: Clear where imports come from

## Component Architecture

### Component Organization

Each component lives in its own folder with:
- Component file (`component-name.component.tsx`)
- Optional test file (`component-name.component.test.tsx`)

**Why this pattern?**

- **Self-contained**: Related files are grouped together
- **Easy to find**: Clear naming convention
- **Scalable**: Can add styles, stories, or other files later

### Component Patterns

- **Functional components**: Modern React approach
- **Memo for optimization**: Used selectively where needed (navigation, lists)
- **Composition over inheritance**: Small, reusable components

## Services Layer

The `services/` directory contains external integrations (currently just AI service).

**Why a services layer?**

- **Separation of concerns**: Business logic separate from UI
- **Testability**: Easy to mock for testing
- **Reusability**: Can be used from multiple components
- **Future-proof**: Easy to add more services (analytics, API, etc.)

## Testing Strategy

**Current approach**: Basic Jest setup with React Native Testing Library.

**Why minimal testing for a small app?**

- **Pragmatic**: Focus on manual testing for rapid iteration
- **Can expand later**: Infrastructure is in place
- **Component tests**: Where they add most value (button, container)

As the app grows, we can add more comprehensive tests without changing the architecture.

## What We Deliberately Avoided

### Redux / Complex State Management

**Why not**: Overkill for simple CRUD operations on a task list. Zustand handles our needs with 90% less code.

### Context API for Global State

**Why not**: While simpler, it lacks persistence middleware and requires more boilerplate for our use case.

### Feature-Based Folders

**Why not**: For a small app, organizing by type (components, screens) is clearer and avoids premature optimization.

### Custom Hooks for Everything

**Why not**: We use hooks where they add value (audio recording), but don't abstract everything. Simple components are fine.

### Complex Navigation Patterns

**Why not**: Stack + Tabs is sufficient. No need for nested navigators or complex routing.

### State Management Libraries (MobX, Recoil, etc.)

**Why not**: Zustand is simpler and sufficient. No need for additional complexity.

## Future Considerations

If this app grows significantly, consider:

1. **Feature-based folders**: If components/screens become too numerous
2. **API layer abstraction**: If multiple API endpoints are added
3. **Error boundary components**: For better error handling
4. **More comprehensive testing**: As complexity increases
5. **Performance monitoring**: If performance becomes a concern

## Summary

This architecture prioritizes:

✅ **Simplicity** over complexity  
✅ **Developer experience** over theoretical purity  
✅ **Pragmatic choices** over "best practices" that don't fit  
✅ **Maintainability** through clear structure and modern tools  

For a small to-do app, this provides an excellent foundation that's easy to understand, modify, and extend without unnecessary overhead.

