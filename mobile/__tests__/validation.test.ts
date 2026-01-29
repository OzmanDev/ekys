import {
    validateFullName,
    validateDateOfBirth,
    validateNationality,
    validateDocumentType,
    validateDocumentNumber,
    validateAddress,
    validateCity,
    validateCountry,
    validateProfileStep,
    validateDocumentStep,
    validateAddressStep,
} from '../src/presentation/utils/validation';

describe('Validation Utils', () => {
    describe('validateFullName', () => {
        it('should accept valid full names', () => {
            expect(validateFullName('Jane Doe')).toBeNull();
            expect(validateFullName('John Smith-Jones')).toBeNull();
            expect(validateFullName("Mary O'Brien")).toBeNull();
        });

        it('should reject empty names', () => {
            expect(validateFullName('')).toBe('Full name is required');
            expect(validateFullName('   ')).toBe('Full name is required');
        });

        it('should reject names too short', () => {
            expect(validateFullName('J')).toBe('Full name must be at least 2 characters');
        });

        it('should reject names too long', () => {
            expect(validateFullName('a'.repeat(101))).toBe('Full name must not exceed 100 characters');
        });

        it('should reject invalid characters', () => {
            expect(validateFullName('Jane Doe123')).toBe('Full name can only contain letters, spaces, hyphens, and apostrophes');
            expect(validateFullName('Jane@Doe')).toBe('Full name can only contain letters, spaces, hyphens, and apostrophes');
        });
    });

    describe('validateDateOfBirth', () => {
        it('should accept valid dates for adults', () => {
            const today = new Date();
            const validDate = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate());
            expect(validateDateOfBirth(validDate.toISOString().split('T')[0])).toBeNull();
        });

        it('should reject empty dates', () => {
            expect(validateDateOfBirth('')).toBe('Date of birth is required');
        });

        it('should reject minors', () => {
            const today = new Date();
            const minorDate = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());
            expect(validateDateOfBirth(minorDate.toISOString().split('T')[0])).toBe('You must be at least 18 years old');
        });

        it('should reject unrealistic dates', () => {
            expect(validateDateOfBirth('1800-01-01')).toBe('Please enter a valid date of birth');
        });
    });

    describe('validateNationality', () => {
        it('should accept valid nationalities', () => {
            expect(validateNationality('US')).toBeNull();
            expect(validateNationality('United States')).toBeNull();
        });

        it('should reject empty nationalities', () => {
            expect(validateNationality('')).toBe('Nationality is required');
        });

        it('should reject short nationalities', () => {
            expect(validateNationality('U')).toBe('Nationality must be at least 2 characters');
        });

        it('should reject invalid characters', () => {
            expect(validateNationality('US123')).toBe('Nationality can only contain letters and spaces');
        });
    });

    describe('validateDocumentType', () => {
        it('should accept valid document types', () => {
            expect(validateDocumentType('passport')).toBeNull();
            expect(validateDocumentType('national_id')).toBeNull();
            expect(validateDocumentType('drivers_license')).toBeNull();
        });

        it('should reject empty document type', () => {
            expect(validateDocumentType('')).toBe('Document type is required');
        });

        it('should reject invalid document types', () => {
            expect(validateDocumentType('invalid')).toBe('Invalid document type');
        });
    });

    describe('validateDocumentNumber', () => {
        it('should accept valid document numbers', () => {
            expect(validateDocumentNumber('AB1234567')).toBeNull();
            expect(validateDocumentNumber('PASS-123-456')).toBeNull();
        });

        it('should reject empty document number', () => {
            expect(validateDocumentNumber('')).toBe('Document number is required');
        });

        it('should reject short numbers', () => {
            expect(validateDocumentNumber('AB')).toBe('Document number must be at least 3 characters');
        });

        it('should reject invalid characters', () => {
            expect(validateDocumentNumber('AB@1234')).toBe('Document number can only contain letters, numbers, hyphens, and spaces');
        });
    });

    describe('validateAddress', () => {
        it('should accept valid addresses', () => {
            expect(validateAddress('123 Main Street')).toBeNull();
            expect(validateAddress('456 Oak Ave, Suite 100')).toBeNull();
        });

        it('should reject empty address', () => {
            expect(validateAddress('')).toBe('Address is required');
        });

        it('should reject short address', () => {
            expect(validateAddress('123')).toBe('Address must be at least 5 characters');
        });

        it('should reject long address', () => {
            expect(validateAddress('a'.repeat(201))).toBe('Address must not exceed 200 characters');
        });

        it('should reject invalid characters', () => {
            expect(validateAddress('123 Main@Street')).toBe('Address contains invalid characters');
        });
    });

    describe('validateCity', () => {
        it('should accept valid cities', () => {
            expect(validateCity('New York')).toBeNull();
            expect(validateCity('Los Angeles')).toBeNull();
        });

        it('should reject empty city', () => {
            expect(validateCity('')).toBe('City is required');
        });

        it('should reject short city', () => {
            expect(validateCity('L')).toBe('City must be at least 2 characters');
        });

        it('should reject invalid characters', () => {
            expect(validateCity('New York123')).toBe('City can only contain letters, spaces, hyphens, and apostrophes');
        });
    });

    describe('validateCountry', () => {
        it('should accept valid countries', () => {
            expect(validateCountry('United States')).toBeNull();
            expect(validateCountry('US')).toBeNull();
        });

        it('should reject empty country', () => {
            expect(validateCountry('')).toBe('Country is required');
        });

        it('should reject short country', () => {
            expect(validateCountry('U')).toBe('Country must be at least 2 characters');
        });
    });

    describe('validateProfileStep', () => {
        it('should validate complete profile', () => {
            const result = validateProfileStep('Jane Doe', '2000-01-01', 'US');
            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        it('should collect all profile errors', () => {
            const result = validateProfileStep('', '', '');
            expect(result.isValid).toBe(false);
            expect(result.errors).toHaveLength(3);
        });
    });

    describe('validateDocumentStep', () => {
        it('should validate complete document', () => {
            const result = validateDocumentStep('passport', 'AB123456');
            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        it('should collect all document errors', () => {
            const result = validateDocumentStep('', '');
            expect(result.isValid).toBe(false);
            expect(result.errors).toHaveLength(2);
        });
    });

    describe('validateAddressStep', () => {
        it('should validate complete address', () => {
            const result = validateAddressStep('123 Main St', 'NYC', 'US');
            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        it('should collect all address errors', () => {
            const result = validateAddressStep('', '', '');
            expect(result.isValid).toBe(false);
            expect(result.errors).toHaveLength(3);
        });
    });
});
