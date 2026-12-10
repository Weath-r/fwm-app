(() => {
    const script = document.currentScript;
    if (!script) {
        return;
    }
    const origin = new URL(script.src).origin;
    const titles = {
        el: "Πρόγνωση καιρού για Φθιώτιδα - myWeathr",
        en: "Weather forecast for Fthiotida - myWeathr",
    };

    const estimateHeight = (width) => {
        const mapRatio = width >= 1024 ? 0.609 : width >= 640 ? 0.629 : 0.669;
        const chrome = width < 480 ? 326 : width < 768 ? 229 : width < 900 ? 304 : 255;
        return Math.round(width * mapRatio + chrome);
    };

    document.querySelectorAll('[data-fwm-embed="fthiotida"]').forEach((container) => {
        if (container.querySelector("iframe")) {
            return;
        }
        const lng = container.getAttribute("data-lng") === "en" ? "en" : "el";
        const partner = container.getAttribute("data-partner");
        const query = partner ? `?partner=${encodeURIComponent(partner)}` : "";
        const iframe = document.createElement("iframe");
        iframe.src = `${origin}/embed/${lng}/fthiotida${query}`;
        iframe.title = titles[lng];
        iframe.loading = "lazy";
        iframe.setAttribute("scrolling", "no");
        iframe.style.cssText = `display:block;width:100%;border:0;overflow:hidden;height:${estimateHeight(container.clientWidth || 360)}px`;
        container.appendChild(iframe);
    });

    if (window.fwmEmbedListening) {
        return;
    }
    window.fwmEmbedListening = true;
    window.addEventListener("message", (event) => {
        if (event.origin !== origin || event.data?.type !== "fwm:embed:height") {
            return;
        }
        document.querySelectorAll('[data-fwm-embed="fthiotida"] iframe').forEach((iframe) => {
            if (iframe.contentWindow === event.source) {
                iframe.style.height = `${event.data.height}px`;
                iframe.style.display = event.data.height > 0 ? "block" : "none";
            }
        });
    });
})();
