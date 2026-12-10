export function isDebugMode() {
    return new URLSearchParams(window.location.search).get("debug") === "1";
}
