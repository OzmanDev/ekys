# Mobile App Clean Architecture

This project follows Clean Architecture principles with clear separation of concerns across multiple layers.

## Directory Structure

```
src/
├── core/                       # Infrastructure & Cross-cutting concerns
│   ├── error/                 # Error handling (ApiError, etc)
│   ├── constants/             # App constants and configuration
│   ├── utils/                 # Shared utilities (optional, for future use)
│   └── ServiceLocator.ts      # Dependency Injection container
│
├── domain/                    # Business Logic Layer (Enterprise Rules)
│   ├── entities/              # Core business objects (User, Onboarding, etc)
│   ├── usecases/              # Application use cases (business processes)
│   │   ├── loginUseCase.ts
│   │   ├── fetchUserUseCase.ts
│   │   ├── restoreSessionUseCase.ts
│   │   ├── submitOnboardingUseCase.ts
│   │   ├── fetchVerificationUseCase.ts
│   │   └── index.ts
│   └── repositories/          # Abstract repository interfaces
│       ├── IAuthRepository.ts
│       ├── IOnboardingRepository.ts
│       ├── IVerificationRepository.ts
│       └── index.ts
│
├── data/                      # Data Layer (Interface Adapters)
│   ├── datasources/           # Data source implementations (API clients, storage)
│   │   ├── RemoteDataSource.ts   # HTTP API client
│   │   └── index.ts
│   ├── repositories/          # Concrete repository implementations
│   │   ├── AuthRepository.ts
│   │   ├── OnboardingRepository.ts
│   │   ├── VerificationRepository.ts
│   │   └── index.ts
│   ├── models/                # Data models (optional, for complex transformations)
│   └── index.ts
│
└── presentation/              # Presentation Layer (UI & State Management)
    ├── stores/                # Zustand state management stores
    │   ├── authStore.ts
    │   ├── onboardingStore.ts
    │   ├── themeStore.ts
    │   ├── verificationStore.ts
    │   └── index.ts
    ├── screens/               # React Native screen components
    │   ├── LoginScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── OnboardingScreen.tsx
    │   ├── SettingsScreen.tsx
    │   └── onboarding/        # Onboarding step components
    ├── navigation/            # Navigation configuration
    │   └── AppNavigator.tsx
    ├── components/            # Reusable UI components (optional, for future use)
    ├── theme/                 # Theme definitions and styling
    │   └── index.ts
    ├── types.ts               # Presentation-specific TypeScript types
    └── index.ts
```

## Architecture Layers

### Core Layer (`src/core/`)
Manages infrastructure concerns and cross-cutting functionality:
- **error/**: Custom error classes (ApiError)
- **constants/**: Application constants (API endpoints, storage keys)
- **ServiceLocator**: Dependency injection container that instantiates and manages dependencies

### Domain Layer (`src/domain/`)
Contains pure business logic and application rules (independent of any framework):
- **entities/**: Core domain objects representing business concepts
  - `User`: User profile
  - `AuthTokens`: Authentication credentials
  - `OnboardingDraft`: Onboarding form data
  - `VerificationStatus`: KYC verification status
- **usecases/**: Application-specific business rules
  - Each usecase encapsulates a specific user story or business process
  - Created as factory functions accepting repository dependencies
  - Examples: login, fetchUser, submitOnboarding
- **repositories/**: Abstract interfaces defining repository contracts
  - `IAuthRepository`: Auth-related data operations
  - `IOnboardingRepository`: Onboarding data operations
  - `IVerificationRepository`: Verification data operations

### Data Layer (`src/data/`)
Handles all data source interactions and implements domain repositories:
- **datasources/RemoteDataSource**: HTTP API client
  - Handles all network requests
  - Manages token refresh logic
  - Error handling and response parsing
- **repositories/**: Concrete implementations of domain interfaces
  - Adapts RemoteDataSource to domain repository interfaces
  - Can add caching, transformation logic, or fallbacks
  - Examples: AuthRepository, OnboardingRepository

### Presentation Layer (`src/presentation/`)
Handles user interface and state management:
- **stores/**: Zustand state management
  - `useAuthStore`: Authentication state (login, tokens, user)
  - `useOnboardingStore`: Onboarding form state
  - `useThemeStore`: Theme preference (light/dark)
  - `useVerificationStore`: Verification status
  - Each store is created with useCase dependencies from ServiceLocator
- **screens/**: React Native screen components
  - Use hooks to access stores
  - Call store actions to trigger business logic
  - Manage UI state locally when needed
- **navigation/**: Screen navigation configuration
- **theme/**: UI theme definitions and color scheme
- **types.ts**: TypeScript types for presentation layer

## Data Flow

```
User Action (Screen) 
    ↓
Zustand Store Action (e.g., login)
    ↓
UseCase (e.g., loginUseCase)
    ↓
Repository (e.g., authRepository.login)
    ↓
DataSource (e.g., remoteDataSource.login)
    ↓
API Call
    ↓
Response → (back up the chain with transformations)
    ↓
Updated Store State
    ↓
Screen Re-renders
```

## Dependency Management

### ServiceLocator Pattern
The `ServiceLocator` class in `src/core/ServiceLocator.ts` manages all dependencies:

```typescript
const serviceLocator = ServiceLocator.getInstance();

// Access initialized usecases
await serviceLocator.loginUseCase(email, password);
await serviceLocator.fetchUserUseCase();
```

**Flow:**
1. ServiceLocator creates RemoteDataSource
2. ServiceLocator creates concrete repositories with RemoteDataSource
3. ServiceLocator creates usecases with repository dependencies
4. Presentation layer accesses usecases through ServiceLocator

### Benefits
- **Decoupling**: Presentation layer doesn't directly depend on data layer
- **Testability**: Easy to mock repositories and datasources
- **Flexibility**: Can swap implementations (e.g., local storage instead of API)
- **Single Responsibility**: Each layer has one reason to change

## Key Principles

1. **Dependency Inversion**: High-level modules (presentation, domain) don't depend on low-level modules (data). Both depend on abstractions (repositories).

2. **Separation of Concerns**: Each layer has distinct responsibilities
   - Core: Infrastructure
   - Domain: Business rules (framework-agnostic)
   - Data: Data access implementations
   - Presentation: UI and state management

3. **Testability**: Each layer can be tested independently
   - Mock repositories in usecase tests
   - Mock usecases in store tests
   - Mock stores in component tests

4. **Scalability**: Adding new features follows the same pattern
   - Create entity if needed
   - Create usecase
   - Create repository interface and implementation
   - Create store
   - Create screens

## Adding a New Feature

Example: Adding a "Profile Update" feature

1. **Domain Layer**:
   ```typescript
   // domain/usecases/updateProfileUseCase.ts
   export function createUpdateProfileUseCase(authRepository: IAuthRepository) {
     return async function updateProfileUseCase(profile: Partial<User>) {
       return authRepository.updateProfile(profile);
     };
   }
   ```

2. **Domain Layer** (Extend repository):
   ```typescript
   // domain/repositories/IAuthRepository.ts
   export interface IAuthRepository {
     // ... existing methods
     updateProfile(profile: Partial<User>): Promise<User>;
   }
   ```

3. **Data Layer**:
   ```typescript
   // data/repositories/AuthRepository.ts
   async updateProfile(profile: Partial<User>): Promise<User> {
     return this.remoteDataSource.updateProfile(profile);
   }
   ```

4. **Core Layer**:
   ```typescript
   // core/ServiceLocator.ts
   this.updateProfileUseCase = createUpdateProfileUseCase(this.authRepository);
   ```

5. **Presentation Layer**:
   ```typescript
   // presentation/stores/authStore.ts
   updateProfile: async (profile) => {
     const updated = await serviceLocator.updateProfileUseCase(profile);
     set({ user: updated });
   }
   ```

## Testing Strategy

- **Unit Tests**: Test usecases with mocked repositories
- **Integration Tests**: Test repositories with mocked datasources
- **Component Tests**: Test screens with mocked stores
- **Store Tests**: Test store logic with mocked usecases

## Migration Notes

- Old imports from `src/store/` → Use `src/presentation/stores/`
- Old imports from `src/data/api.ts` → Use `src/core/error` or `src/data/datasources/`
- Old imports from `src/domain/usecases` → Access through `ServiceLocator.getInstance()`
- Old imports from `src/navigation/` → Use `src/presentation/navigation/`
- Old imports from `src/screens/` → Use `src/presentation/screens/`
- Old imports from `src/theme/` → Use `src/presentation/theme/`
