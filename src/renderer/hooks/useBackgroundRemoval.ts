/**
 * useBackgroundRemoval Hook
 *
 * React hook for managing background removal with model loading state and progress.
 */

import { useState, useCallback, useRef } from 'react';
import { getBackgroundRemovalService, ModelLoadingState } from '../services/backgroundRemoval';

/**
 * Progress information
 */
interface ProgressInfo {
  key: string;
  current: number;
  total: number;
  percentage: number;
}

/**
 * Hook return type
 */
interface UseBackgroundRemovalReturn {
  /** Current model loading state */
  modelState: ModelLoadingState;
  /** Download/loading progress (0-100) */
  progress: number;
  /** Detailed progress information */
  progressInfo: ProgressInfo | null;
  /** Error message if any */
  error: string | null;
  /** Preload models manually */
  preloadModel: () => Promise<void>;
  /** Remove background from an image */
  removeBackground: (image: HTMLImageElement | HTMLCanvasElement | Blob) => Promise<Blob>;
  /** Clear any errors */
  clearError: () => void;
}

/**
 * Custom hook for background removal functionality
 */
export function useBackgroundRemoval(): UseBackgroundRemovalReturn {
  const [modelState, setModelState] = useState<ModelLoadingState>('not-loaded');
  const [progress, setProgress] = useState<number>(0);
  const [progressInfo, setProgressInfo] = useState<ProgressInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const serviceRef = useRef(getBackgroundRemovalService({
    progress: (key: string, current: number, total: number) => {
      const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
      setProgress(percentage);
      setProgressInfo({ key, current, total, percentage });
    },
  }));

  /**
   * Preload models
   */
  const preloadModel = useCallback(async () => {
    const service = serviceRef.current;

    if (service.getState() === 'ready') {
      return;
    }

    if (service.getState() === 'loading') {
      return;
    }

    try {
      setModelState('loading');
      setProgress(0);
      setError(null);

      await service.preloadModels();

      setModelState('ready');
      setProgress(100);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load models';
      setError(errorMessage);
      setModelState('error');
      console.error('Model preload error:', err);
    }
  }, []);

  /**
   * Remove background from image
   */
  const removeBackground = useCallback(async (
    image: HTMLImageElement | HTMLCanvasElement | Blob
  ): Promise<Blob> => {
    const service = serviceRef.current;

    try {
      setError(null);

      // If models aren't loaded, load them first
      if (service.getState() !== 'ready') {
        setModelState('loading');
        await service.preloadModels();
        setModelState('ready');
      }

      const result = await service.removeBackground(image);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Background removal failed';
      setError(errorMessage);
      setModelState('error');
      throw err;
    }
  }, []);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
    if (modelState === 'error') {
      setModelState('not-loaded');
    }
  }, [modelState]);

  return {
    modelState,
    progress,
    progressInfo,
    error,
    preloadModel,
    removeBackground,
    clearError,
  };
}

export default useBackgroundRemoval;
