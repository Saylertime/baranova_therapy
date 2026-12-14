(() => {
    'use strict';

    const GA_ID = 'G-JE0X1C8C9T';
    const YM_ID = 115080614;
    const CONSENT_KEY = 'analytics_consent_v1';

    let analyticsStarted = false;

    function getConsent() {
        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            localStorage.setItem(CONSENT_KEY, value);
        } catch {
            // Хранилище недоступно.
        }
    }

    function loadScript(src) {
        const script = document.createElement('script');
        script.async = true;
        script.src = src;
        document.head.appendChild(script);
    }

    function initGoogleAnalytics() {
        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        window.gtag('js', new Date());

        window.gtag('config', GA_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            send_page_view: false
        });

        window.gtag('event', 'page_view', {
            page_location: location.origin + location.pathname,
            page_referrer: '',
            page_title: 'Anna Baranova Therapy'
        });

        loadScript(
            'https://www.googletagmanager.com/gtag/js?id=' + GA_ID
        );
    }

    function initYandexMetrika() {
        window.ym = window.ym || function () {
            (window.ym.a = window.ym.a || []).push(arguments);
        };

        window.ym.l = Date.now();

        window.ym(YM_ID, 'init', {
            clickmap: false,
            trackLinks: false,
            accurateTrackBounce: true,
            webvisor: false,
            trackHash: false,
            ecommerce: false,
            defer: true
        });

        window.ym(
            YM_ID,
            'hit',
            location.origin + location.pathname,
            {
                title: 'Anna Baranova Therapy',
                referer: ''
            }
        );

        loadScript('https://mc.yandex.ru/metrika/tag.js');
    }

    function startAnalytics() {
    window['ga-disable-' + GA_ID] = false;
        if (analyticsStarted || getConsent() !== 'accepted') {
            return;
        }

        analyticsStarted = true;

        initGoogleAnalytics();
        initYandexMetrika();
    }

    function trackEvent(eventName) {
        if (!analyticsStarted || getConsent() !== 'accepted') {
            return;
        }

        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName);
        }

        if (typeof window.ym === 'function') {
            window.ym(YM_ID, 'reachGoal', eventName);
        }
    }

    function clearAnalyticsCookies() {
        document.cookie.split(';').forEach(cookie => {
            const name = cookie.split('=')[0].trim();

            if (
                name === '_ga' ||
                name.startsWith('_ga_') ||
                name.startsWith('_ym')
            ) {
                const expired =
                    '=; Max-Age=0; Path=/; SameSite=Lax';

                document.cookie = name + expired;

                document.cookie =
                    name + expired +
                    '; Domain=' + location.hostname;

                document.cookie =
                    name + expired +
                    '; Domain=.' + location.hostname;
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const banner = document.getElementById('cookie-banner');
        const accept = document.getElementById('cookie-accept');
        const reject = document.getElementById('cookie-reject');
        const settings = document.getElementById('cookie-settings');

        const consent = getConsent();

        if (consent === 'accepted') {
            startAnalytics();
        } else if (consent !== 'rejected') {
            banner.hidden = false;
        }

        accept.addEventListener('click', () => {
            saveConsent('accepted');
            banner.hidden = true;
            startAnalytics();
        });

        reject.addEventListener('click', () => {
            const wasActive = analyticsStarted;

            saveConsent('rejected');
            banner.hidden = true;

            window['ga-disable-' + GA_ID] = true;

            if (typeof window.ym === 'function') {
                window.ym(YM_ID, 'destruct');
            }

            clearAnalyticsCookies();

            if (wasActive) {
                location.reload();
            }
        });

        settings.addEventListener('click', () => {
            banner.hidden = false;
        });

        document.addEventListener('click', event => {
            const element = event.target.closest('[data-analytics]');

            if (!element) {
                return;
            }

            element.dataset.analytics
                .split(/\s+/)
                .filter(Boolean)
                .forEach(trackEvent);
        });
    });
})();
