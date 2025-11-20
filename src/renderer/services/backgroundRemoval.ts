/**
 * Background Removal Service
 *
 * Wrapper for @imgly/background-removal library providing browser-based ML
 * background removal with WebAssembly acceleration.
 */

import { removeBackground as imglyRemoveBackground, Config } from '@imgly/background-removal';

/**
 * Model loading states
 */
export type ModelLoadingState = 'not-loaded' | 'loading' | 'ready' | 'error';

/**
 * Progress callback type
 */
export type ProgressCallback = (key: string, current: number, total: number) => void;

/**
 * Background Removal Service Configuration
 */
interface BackgroundRemovalConfig {
  publicPath?: string;
  debug?: boolean;
  progress?: ProgressCallback;
}

/**
 * Service for removing backgrounds from images using AI/ML
 */
class BackgroundRemovalService {
  private state: ModelLoadingState = 'not-loaded';
  private config: Config;
  private modelLoadPromise: Promise<void> | null = null;

  constructor(config: BackgroundRemovalConfig = {}) {
    this.config = {
      publicPath: config.publicPath || 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.8/dist/resources/',
      debug: config.debug || false,
      progress: config.progress,
    };
  }

  /**
   * Get current model loading state
   */
  getState(): ModelLoadingState {
    return this.state;
  }

  /**
   * Preload models for background removal
   * Downloads ~80MB of model data on first use (cached by browser)
   */
  async preloadModels(): Promise<void> {
    if (this.state === 'ready') {
      return;
    }

    if (this.state === 'loading') {
      return this.modelLoadPromise || Promise.resolve();
    }

    this.state = 'loading';

    this.modelLoadPromise = (async () => {
      try {
        // Create a small 1x1 transparent image to trigger model loading
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 1, 1);
        }

        // This will download and cache the models
        await imglyRemoveBackground(canvas, this.config);

        this.state = 'ready';
      } catch (error) {
        this.state = 'error';
        console.error('Failed to preload background removal models:', error);
        throw error;
      }
    })();

    return this.modelLoadPromise;
  }

  /**
   * Remove background from an image
   *
   * @param image - HTML Image element, Canvas, or Blob
   * @returns Blob of PNG image with transparent background
   */
  async removeBackground(
    image: HTMLImageElement | HTMLCanvasElement | Blob
  ): Promise<Blob> {
    if (this.state !== 'ready') {
      await this.preloadModels();
    }

    try {
      const result = await imglyRemoveBackground(image, this.config);
      return result;
    } catch (error) {
      console.error('Background removal failed:', error);
      throw new Error(`Failed to remove background: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Reset service state (useful for testing or debugging)
   */
  reset(): void {
    this.state = 'not-loaded';
    this.modelLoadPromise = null;
  }
}

/**
 * Singleton instance
 */
let serviceInstance: BackgroundRemovalService | null = null;

/**
 * Get or create the background removal service instance
 */
export function getBackgroundRemovalService(config?: BackgroundRemovalConfig): BackgroundRemovalService {
  if (!serviceInstance) {
    serviceInstance = new BackgroundRemovalService(config);
  }
  return serviceInstance;
}

/**
 * Reset the service singleton (useful for testing)
 */
export function resetBackgroundRemovalService(): void {
  if (serviceInstance) {
    serviceInstance.reset();
  }
  serviceInstance = null;
}

export default BackgroundRemovalService;
