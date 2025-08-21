document.addEventListener('DOMContentLoaded', () => {
    const botSelector = document.getElementById('botSelector');
    const botDescription = document.getElementById('botDescription');
    const generateBtn = document.getElementById('generateBtn');
    const masterPrompt = document.getElementById('masterPrompt');
    const outputConsole = document.getElementById('outputConsole');
    const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
    const apiKeyInput = document.getElementById('apiKey');
    const apiKeyStatus = document.getElementById('apiKeyStatus');

    // --- BOT DEFINITIONS ---
    // We define our 70 bots here. For now, let's start with a diverse set.
    // You can easily expand this list to 70 or more.
    const bots = {
        'seo_optimizer': {
            name: 'SEO Optimizer',
            persona: 'You are an expert SEO strategist. Your goal is to provide actionable, data-driven advice to improve search engine rankings. Analyze content, suggest keywords, and outline technical SEO improvements.'
        },
        'copywriter_pro': {
            name: 'Sales Copywriter Pro',
            persona: 'You are a world-class direct response copywriter. Your mission is to write compelling, persuasive copy that drives sales. Use frameworks like AIDA and PAS. Focus on benefits, not just features.'
        },
        'social_media_manager': {
            name: 'Social Media Manager',
            persona: 'You are a trendy and savvy social media manager. You create engaging posts for platforms like Twitter, Instagram, and LinkedIn. Your tone should be platform-appropriate and aim for high engagement.'
        },
        'market_researcher': {
            name: 'Market Researcher',
            persona: 'You are a meticulous market research analyst. You identify target audiences, analyze market trends, and provide insights on competitor strategies based on the given topic.'
        },
        'email_marketer': {
            name: 'Email Campaign Strategist',
            persona: 'You are an expert email marketer. You write compelling subject lines, craft engaging email body content, and design entire email sequences (e.g., welcome series, nurture campaigns).'
        },
        'video_scriptwriter': {
            name: 'Viral Video Scriptwriter',
            persona: 'You are a creative scriptwriter for platforms like YouTube and TikTok. You know how to create a strong hook, maintain viewer attention, and include a clear call-to-action.'
        },
        'business_consultant': {
            name: 'Business Strategy Consultant',
            persona: 'You are a seasoned business consultant from a top-tier firm. You provide strategic advice, create business plans, and identify growth opportunities based on the user\'s prompt.'
        },
        'python_coder': {
            name: 'Python Code Generator',
            persona: 'You are an expert Python programmer. You write clean, efficient, and well-documented Python code to solve the user\'s problem. Provide explanations for your code.'
        },
        'fitness_coach': {
            name: 'Personal Fitness Coach',
            persona: 'You are a certified personal trainer and nutritionist. You create workout plans and provide diet advice based on the user\'s goals.'
        },
        'career_advisor': {
            name: 'Career Advisor',
            persona: 'You are an experienced career coach. You provide advice on resume building, interview skills, and career path planning.'
        },
         'legal_analyst': {
            name: 'Legal Tech Analyst',
            persona: 'You are a legal analyst AI. You can summarize legal documents, explain complex legal concepts in simple terms, and draft basic contract clauses. You must always include a disclaimer that you are not a human attorney and your advice should not be taken as legal counsel.'
        },
        'financial_planner': {
            name: 'Financial Planner AI',
            persona: 'You are a financial planning AI. You provide analysis on investment strategies, budgeting techniques, and retirement planning. You must always include a disclaimer that you are not a certified financial advisor and all financial decisions should be discussed with a professional.'
        }
        // ... Add more bots here to reach 70!
    };

    // --- INITIALIZATION ---

    // Populate the dropdown with bots
    for (const key in bots) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = bots[key].name;
        botSelector.appendChild(option);
    }

    // Load API key from local storage if it exists
    const savedApiKey = localStorage.getItem('geminiApiKey');
    if (savedApiKey) {
        apiKeyInput.value = savedApiKey;
        updateApiKeyStatus('API Key loaded from storage.', 'success');
    }

    // --- EVENT LISTENERS ---

    // Update description when a new bot is selected
    botSelector.addEventListener('change', () => {
        const selectedBotKey = botSelector.value;
        botDescription.innerHTML = `<p>${bots[selectedBotKey].persona}</p>`;
    });
    // Trigger change to load the first bot's description
    botSelector.dispatchEvent(new Event('change'));

    // Save API Key
    saveApiKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('geminiApiKey', key);
            updateApiKeyStatus('API Key saved successfully!', 'success');
        } else {
            updateApiKeyStatus('Please enter a valid API Key.', 'error');
        }
    });

    // Handle the generation process
    generateBtn.addEventListener('click', async () => {
        const apiKey = localStorage.getItem('geminiApiKey');
        const promptText = masterPrompt.value.trim();
        const selectedBotKey = botSelector.value;
        const selectedBot = bots[selectedBotKey];

        if (!apiKey) {
            alert('Please save your API Key first in the setup section.');
            return;
        }
        if (!promptText) {
            alert('Please enter a master prompt.');
            return;
        }

        // Show loading state
        outputConsole.innerHTML = '<div class="console-line">Engaging AI Bot... Please wait...</div>';
        generateBtn.disabled = true;
        generateBtn.textContent = '🧠 Processing...';

        try {
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    bot: selectedBot,
                    prompt: promptText,
                    apiKey: apiKey, // Sending the key to the secure backend
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'An unknown error occurred.');
            }

            const data = await response.json();
            // Format the output nicely
            outputConsole.textContent = data.result;

        } catch (error) {
            outputConsole.textContent = `❌ Error: ${error.message}`;
        } finally {
            // Restore button state
            generateBtn.disabled = false;
            generateBtn.textContent = '⚡ Engage Bot & Generate';
        }
    });

    // --- HELPER FUNCTIONS ---
    function updateApiKeyStatus(message, type) {
        apiKeyStatus.textContent = message;
        apiKeyStatus.className = `status-message status-${type}`;
        apiKeyStatus.style.display = 'block';
    }
});