import { useState, useCallback } from 'react';
import { encodeRequest, decodeRequest } from '../utils/api';

/**
 * Custom hook encapsulating encode and decode operations.
 * Manages loading, progress, error, and result state.
 */
export function useStego() {
  const [encodeState, setEncodeState] = useState({
    loading:  false,
    progress: 0,
    error:    null,
    result:   null,
  });

  const [decodeState, setDecodeState] = useState({
    loading: false,
    error:   null,
    result:  null,
  });

  // ── ENCODE ────────────────────────────────────────────────────────────────
  const encode = useCallback(async (params) => {
    setEncodeState({ loading: true, progress: 0, error: null, result: null });

    try {
      const result = await encodeRequest({
        ...params,
        onProgress: (evt) => {
          if (evt.total) {
            const pct = Math.round((evt.loaded / evt.total) * 100);
            setEncodeState(prev => ({ ...prev, progress: pct }));
          }
        },
      });

      setEncodeState({ loading: false, progress: 100, error: null, result });
      return result;

    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        'Encoding failed. Please try again.';
      setEncodeState({ loading: false, progress: 0, error: message, result: null });
      throw new Error(message);
    }
  }, []);

  // ── DECODE ────────────────────────────────────────────────────────────────
  const decode = useCallback(async (stegoImage, password) => {
    setDecodeState({ loading: true, error: null, result: null });

    try {
      const result = await decodeRequest(stegoImage, password);
      setDecodeState({ loading: false, error: null, result });
      return result;

    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        'Decoding failed. Please try again.';
      setDecodeState({ loading: false, error: message, result: null });
      throw new Error(message);
    }
  }, []);

  // ── Reset helpers ─────────────────────────────────────────────────────────
  const resetEncode = useCallback(() => {
    setEncodeState({ loading: false, progress: 0, error: null, result: null });
  }, []);

  const resetDecode = useCallback(() => {
    setDecodeState({ loading: false, error: null, result: null });
  }, []);

  return { encodeState, decodeState, encode, decode, resetEncode, resetDecode };
}
