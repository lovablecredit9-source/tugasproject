import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIsMobile } from "./use-mobile";

afterEach(() => vi.restoreAllMocks());

describe("useIsMobile", () => {
  it("updates when the viewport changes and removes its listener on unmount", () => {
    let onChange: (() => void) | undefined;
    const removeEventListener = vi.fn();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_event, listener) => {
        if (typeof listener === "function") onChange = () => listener(new Event("change"));
      }),
      removeEventListener,
      dispatchEvent: vi.fn(() => true),
    }));
    const width = vi.spyOn(window, "innerWidth", "get").mockReturnValue(1024);
    const { result, unmount } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
    act(() => {
      width.mockReturnValue(375);
      onChange?.();
    });
    expect(result.current).toBe(true);
    unmount();
    expect(removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});