import React, { useEffect } from 'react';
import LIVE_CHAT_CONFIG from '../../config/liveChatConfig';

const SimpleSubizWidget = () => {
    useEffect(() => {
        // Load Subiz widget script
        const script = document.createElement('script');
        script.src = 'https://widget.subiz.com/static/js/app.js';
        script.async = true;
        
        script.onload = () => {
            console.log('Subiz script loaded successfully');
            
            // Check if Subiz is available
            if (window.Subiz) {
                console.log('Subiz object found, initializing...');
                
                try {
                    window.Subiz.init({
                        widgetId: LIVE_CHAT_CONFIG.SUBIZ.widgetId,
                        theme: LIVE_CHAT_CONFIG.SUBIZ.theme,
                        position: LIVE_CHAT_CONFIG.SUBIZ.position,
                        autoOpen: LIVE_CHAT_CONFIG.SUBIZ.settings?.autoOpen || false
                    });
                    console.log('Subiz widget initialized successfully');
                } catch (error) {
                    console.error('Error initializing Subiz widget:', error);
                }
            } else {
                console.error('Subiz object not found on window');
            }
        };
        
        script.onerror = (error) => {
            console.error('Failed to load Subiz script:', error);
        };
        
        document.head.appendChild(script);
        
        return () => {
            // Cleanup
            if (document.head.contains(script)) {
                document.head.removeChild(script);
            }
        };
    }, []);

    return null; // This component doesn't render anything
};

export default SimpleSubizWidget;

