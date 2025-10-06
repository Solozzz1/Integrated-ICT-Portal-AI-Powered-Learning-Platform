import * as Sentry from "@sentry/nextjs"

export class PerformanceMonitor {
    private static instance: PerformanceMonitor
    private measurements: Map<string, number> = new Map()

    static getInstance(): PerformanceMonitor {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor()
        }
        return PerformanceMonitor.instance
    }

    startMeasurement(name: string): void {
        this.measurements.set(name, performance.now())
    }

    endMeasurement(name: string): number | null {
        const startTime = this.measurements.get(name)
        if (!startTime) {
            console.warn(`Performance measurement "${name}" was not started`)
            return null
        }

        const duration = performance.now() - startTime
        this.measurements.delete(name)

        // Log performance metrics to Sentry
        Sentry.addBreadcrumb({
            category: 'performance',
            message: `Performance measurement: ${name}`,
            data: { duration },
            level: 'info',
        })

        // Send custom performance metric
        Sentry.setMeasurement(name, duration, 'millisecond')

        // Log to console in development
        if (process.env.NODE_ENV === 'development') {
            console.log(`Performance: ${name} took ${duration.toFixed(2)}ms`)
        }

        return duration
    }

    measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
        this.startMeasurement(name)
        return fn().finally(() => {
            this.endMeasurement(name)
        })
    }

    measureSync<T>(name: string, fn: () => T): T {
        this.startMeasurement(name)
        try {
            return fn()
        } finally {
            this.endMeasurement(name)
        }
    }
}

// Convenience functions
export const perf = PerformanceMonitor.getInstance()

export const measureApiCall = async <T>(
    endpoint: string,
    fn: () => Promise<T>
): Promise<T> => {
    return perf.measureAsync(`api_call_${endpoint}`, fn)
}

export const measureDatabaseQuery = async <T>(
    query: string,
    fn: () => Promise<T>
): Promise<T> => {
    return perf.measureAsync(`db_query_${query}`, fn)
}

export const measureComponentRender = <T>(
    component: string,
    fn: () => T
): T => {
    return perf.measureSync(`component_render_${component}`, fn)
}

// Web Vitals monitoring
export const reportWebVitals = (metric: any) => {
    // Send to Sentry
    Sentry.addBreadcrumb({
        category: 'web-vitals',
        message: `Web Vital: ${metric.name}`,
        data: {
            value: metric.value,
            delta: metric.delta,
            id: metric.id,
            navigationType: metric.navigationType,
        },
        level: 'info',
    })

    // Send custom measurement
    Sentry.setMeasurement(metric.name, metric.value, 'millisecond')

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
        console.log('Web Vital:', metric)
    }
}
