const STORAGE_KEY = 'chromeAutomationData';

async function saveAutomation(automation) {
    const automations = await getAutomations();
    automations.push(automation);
    return chrome.storage.sync.set({ [STORAGE_KEY]: automations });
}

function getAutomations() {
    return new Promise((resolve) => {
        chrome.storage.sync.get([STORAGE_KEY], (result) => {
            resolve(result[STORAGE_KEY] || []);
        });
    });
}

async function updateAutomation(updatedAutomation) {
    const automations = await getAutomations();
    const index = automations.findIndex(auto => auto.id === updatedAutomation.id);
    if (index !== -1) {
        automations[index] = updatedAutomation;
        return chrome.storage.sync.set({ [STORAGE_KEY]: automations });
    }
}

async function deleteAutomation(automationId) {
    const automations = await getAutomations();
    const filteredAutomations = automations.filter(auto => auto.id !== automationId);
    return chrome.storage.sync.set({ [STORAGE_KEY]: filteredAutomations });
}

export { saveAutomation, getAutomations, updateAutomation, deleteAutomation };