import { RemoteDataSource, configureRemoteDataSource } from '../data/datasources/RemoteDataSource';
import { AuthRepository, OnboardingRepository, VerificationRepository } from '../data/repositories';
import {
    createLoginUseCase,
    createFetchUserUseCase,
    createRestoreSessionUseCase,
    createSubmitOnboardingUseCase,
    createFetchVerificationUseCase,
} from '../domain/usecases';

let _instance: ServiceLocator | null = null;

export class ServiceLocator {
    private remoteDataSource: RemoteDataSource;
    private authRepository: AuthRepository;
    private onboardingRepository: OnboardingRepository;
    private verificationRepository: VerificationRepository;

    public loginUseCase: ReturnType<typeof createLoginUseCase>;
    public fetchUserUseCase: ReturnType<typeof createFetchUserUseCase>;
    public restoreSessionUseCase: ReturnType<typeof createRestoreSessionUseCase>;
    public submitOnboardingUseCase: ReturnType<typeof createSubmitOnboardingUseCase>;
    public fetchVerificationUseCase: ReturnType<typeof createFetchVerificationUseCase>;

    constructor() {
        // Initialize datasources
        this.remoteDataSource = new RemoteDataSource();

        // Initialize repositories
        this.authRepository = new AuthRepository(this.remoteDataSource);
        this.onboardingRepository = new OnboardingRepository(this.remoteDataSource);
        this.verificationRepository = new VerificationRepository(this.remoteDataSource);

        // Initialize usecases
        this.loginUseCase = createLoginUseCase(this.authRepository);
        this.fetchUserUseCase = createFetchUserUseCase(this.authRepository);
        this.restoreSessionUseCase = createRestoreSessionUseCase(this.authRepository);
        this.submitOnboardingUseCase = createSubmitOnboardingUseCase(this.onboardingRepository);
        this.fetchVerificationUseCase = createFetchVerificationUseCase(this.verificationRepository);
    }

    static getInstance(): ServiceLocator {
        if (!_instance) {
            _instance = new ServiceLocator();
        }
        return _instance;
    }

    configureApi(config: Parameters<typeof configureRemoteDataSource>[0]) {
        configureRemoteDataSource(config);
    }
}
