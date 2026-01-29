/**
 * Validation utilities for onboarding form fields
 */

export interface ValidationError {
    field: string;
    message: string;
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}

// Full Name validation
export function validateFullName(name: string): string | null {
    if (!name || name.trim().length === 0) {
        return 'Full name is required';
    }
    if (name.trim().length < 2) {
        return 'Full name must be at least 2 characters';
    }
    if (name.trim().length > 100) {
        return 'Full name must not exceed 100 characters';
    }
    // Check for valid characters (letters, spaces, hyphens, apostrophes)
    if (!/^[a-zA-Z\s\-']+$/.test(name)) {
        return 'Full name can only contain letters, spaces, hyphens, and apostrophes';
    }
    return null;
}

// Date of Birth validation
export function validateDateOfBirth(dateStr: string): string | null {
    if (!dateStr) {
        return 'Date of birth is required';
    }

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
        return 'Invalid date format';
    }

    const today = new Date();
    const age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    const dayDiff = today.getDate() - date.getDate();

    const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;

    if (actualAge < 18) {
        return 'You must be at least 18 years old';
    }
    if (actualAge > 120) {
        return 'Please enter a valid date of birth';
    }

    return null;
}

// Nationality validation
export function validateNationality(nationality: string): string | null {
    if (!nationality || nationality.trim().length === 0) {
        return 'Nationality is required';
    }
    if (nationality.trim().length < 2) {
        return 'Nationality must be at least 2 characters';
    }
    if (nationality.trim().length > 50) {
        return 'Nationality must not exceed 50 characters';
    }
    // Only letters and spaces
    if (!/^[a-zA-Z\s]+$/.test(nationality)) {
        return 'Nationality can only contain letters and spaces';
    }
    return null;
}

// Document Type validation
export function validateDocumentType(type: string): string | null {
    if (!type || type.trim().length === 0) {
        return 'Document type is required';
    }
    const validTypes = ['passport', 'national_id', 'drivers_license'];
    if (!validTypes.includes(type.toLowerCase())) {
        return 'Invalid document type';
    }
    return null;
}

// Document Number validation
export function validateDocumentNumber(number: string): string | null {
    if (!number || number.trim().length === 0) {
        return 'Document number is required';
    }
    if (number.trim().length < 3) {
        return 'Document number must be at least 3 characters';
    }
    if (number.trim().length > 50) {
        return 'Document number must not exceed 50 characters';
    }
    // Allow alphanumeric and some special characters
    if (!/^[a-zA-Z0-9\-\s]+$/.test(number)) {
        return 'Document number can only contain letters, numbers, hyphens, and spaces';
    }
    return null;
}

// Address validation
export function validateAddress(address: string): string | null {
    if (!address || address.trim().length === 0) {
        return 'Address is required';
    }
    if (address.trim().length < 5) {
        return 'Address must be at least 5 characters';
    }
    if (address.trim().length > 200) {
        return 'Address must not exceed 200 characters';
    }
    // Allow most characters commonly used in addresses
    if (!/^[a-zA-Z0-9\s\-.,#/]+$/.test(address)) {
        return 'Address contains invalid characters';
    }
    return null;
}

// City validation
export function validateCity(city: string): string | null {
    if (!city || city.trim().length === 0) {
        return 'City is required';
    }
    if (city.trim().length < 2) {
        return 'City must be at least 2 characters';
    }
    if (city.trim().length > 100) {
        return 'City must not exceed 100 characters';
    }
    if (!/^[a-zA-Z\s\-']+$/.test(city)) {
        return 'City can only contain letters, spaces, hyphens, and apostrophes';
    }
    return null;
}

// Country validation
export function validateCountry(country: string): string | null {
    if (!country || country.trim().length === 0) {
        return 'Country is required';
    }
    if (country.trim().length < 2) {
        return 'Country must be at least 2 characters';
    }
    if (country.trim().length > 100) {
        return 'Country must not exceed 100 characters';
    }
    if (!/^[a-zA-Z\s\-']+$/.test(country)) {
        return 'Country can only contain letters, spaces, hyphens, and apostrophes';
    }
    return null;
}

// Profile step validation
export function validateProfileStep(fullName: string, dateOfBirth: string, nationality: string): ValidationResult {
    const errors: ValidationError[] = [];

    const fullNameError = validateFullName(fullName);
    if (fullNameError) errors.push({ field: 'fullName', message: fullNameError });

    const dateError = validateDateOfBirth(dateOfBirth);
    if (dateError) errors.push({ field: 'dateOfBirth', message: dateError });

    const nationalityError = validateNationality(nationality);
    if (nationalityError) errors.push({ field: 'nationality', message: nationalityError });

    return {
        isValid: errors.length === 0,
        errors,
    };
}

// Document step validation
export function validateDocumentStep(type: string, number: string): ValidationResult {
    const errors: ValidationError[] = [];

    const typeError = validateDocumentType(type);
    if (typeError) errors.push({ field: 'type', message: typeError });

    const numberError = validateDocumentNumber(number);
    if (numberError) errors.push({ field: 'number', message: numberError });

    return {
        isValid: errors.length === 0,
        errors,
    };
}

// Address step validation
export function validateAddressStep(address: string, city: string, country: string): ValidationResult {
    const errors: ValidationError[] = [];

    const addressError = validateAddress(address);
    if (addressError) errors.push({ field: 'address', message: addressError });

    const cityError = validateCity(city);
    if (cityError) errors.push({ field: 'city', message: cityError });

    const countryError = validateCountry(country);
    if (countryError) errors.push({ field: 'country', message: countryError });

    return {
        isValid: errors.length === 0,
        errors,
    };
}
