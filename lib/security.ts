import * as Sentry from "@sentry/nextjs"

export class SecurityMonitor {
    private static instance: SecurityMonitor

    static getInstance(): SecurityMonitor {
        if (!SecurityMonitor.instance) {
            SecurityMonitor.instance = new SecurityMonitor()
        }
        return SecurityMonitor.instance
    }

    // Rate limiting check
    checkRateLimit(identifier: string, limit: number, windowMs: number): boolean {
        // This is a simple in-memory rate limiter
        // In production, you'd want to use Redis or a database
        const key = `rate_limit_${identifier}`
        const now = Date.now()
        const windowStart = now - windowMs

        // Get existing requests from localStorage (simple implementation)
        const existing = JSON.parse(localStorage.getItem(key) || '[]')
        const validRequests = existing.filter((time: number) => time > windowStart)

        if (validRequests.length >= limit) {
            this.logSecurityEvent('rate_limit_exceeded', {
                identifier,
                limit,
                windowMs,
                requests: validRequests.length,
            })
            return false
        }

        // Add current request
        validRequests.push(now)
        localStorage.setItem(key, JSON.stringify(validRequests))
        return true
    }

    // Input validation and sanitization
    sanitizeInput(input: string): string {
        // Basic XSS protection
        return input
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;')
    }

    // SQL injection detection
    detectSQLInjection(input: string): boolean {
        const sqlPatterns = [
            /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
            /(\b(OR|AND)\s+\d+\s*=\s*\d+)/i,
            /(\b(OR|AND)\s+'.*'\s*=\s*'.*')/i,
            /(\bUNION\s+SELECT\b)/i,
            /(\bDROP\s+TABLE\b)/i,
            /(\bINSERT\s+INTO\b)/i,
            /(\bUPDATE\s+SET\b)/i,
            /(\bDELETE\s+FROM\b)/i,
        ]

        return sqlPatterns.some(pattern => pattern.test(input))
    }

    // XSS detection
    detectXSS(input: string): boolean {
        const xssPatterns = [
            /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
            /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
            /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /<img[^>]+src[^>]*>/gi,
        ]

        return xssPatterns.some(pattern => pattern.test(input))
    }

    // Log security events
    logSecurityEvent(event: string, data: any): void {
        console.warn(`Security Event: ${event}`, data)

        // Send to Sentry
        Sentry.captureMessage(`Security Event: ${event}`, {
            level: 'warning',
            tags: {
                security: true,
                event_type: event,
            },
            extra: data,
        })

        // In production, you might want to send to a security monitoring service
        if (process.env.NODE_ENV === 'production') {
            // Send to security monitoring service
            this.sendToSecurityService(event, data)
        }
    }

    private sendToSecurityService(event: string, data: any): void {
        // Implementation would depend on your security monitoring service
        // For example, sending to a webhook or security API
        fetch('/api/security/log', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                event,
                data,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                url: window.location.href,
            }),
        }).catch(error => {
            console.error('Failed to send security event:', error)
        })
    }

    // Validate file upload
    validateFileUpload(file: File, allowedTypes: string[], maxSize: number): {
        valid: boolean
        error?: string
    } {
        // Check file type
        if (!allowedTypes.includes(file.type)) {
            this.logSecurityEvent('invalid_file_type', {
                fileName: file.name,
                fileType: file.type,
                allowedTypes,
            })
            return {
                valid: false,
                error: 'Invalid file type',
            }
        }

        // Check file size
        if (file.size > maxSize) {
            this.logSecurityEvent('file_too_large', {
                fileName: file.name,
                fileSize: file.size,
                maxSize,
            })
            return {
                valid: false,
                error: 'File too large',
            }
        }

        // Check for malicious file names
        if (this.detectMaliciousFileName(file.name)) {
            this.logSecurityEvent('malicious_file_name', {
                fileName: file.name,
            })
            return {
                valid: false,
                error: 'Invalid file name',
            }
        }

        return { valid: true }
    }

    private detectMaliciousFileName(fileName: string): boolean {
        const maliciousPatterns = [
            /\.\./,  // Directory traversal
            /[<>:"|?*]/,  // Invalid characters
            /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i,  // Reserved names
            /\.(exe|bat|cmd|com|pif|scr|vbs|js|jar)$/i,  // Executable extensions
        ]

        return maliciousPatterns.some(pattern => pattern.test(fileName))
    }
}

// Convenience functions
export const security = SecurityMonitor.getInstance()

// Input validation helpers
export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

export const validatePassword = (password: string): {
    valid: boolean
    errors: string[]
} => {
    const errors: string[] = []

    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long')
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter')
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter')
    }

    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number')
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Password must contain at least one special character')
    }

    return {
        valid: errors.length === 0,
        errors,
    }
}

export const sanitizeHtml = (html: string): string => {
    // Basic HTML sanitization
    // In production, you'd want to use a proper HTML sanitization library
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
}
