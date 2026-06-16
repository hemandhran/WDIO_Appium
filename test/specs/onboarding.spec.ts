import { expect } from '@wdio/globals';
import { WaitUtils } from '../../src/utils/WaitUtils.js';

describe('Home Screen Permissions & Onboarding Flow', () => {
    it('should auto-accept alerts and validate home screen texts', async () => {
        // Note: Due to autoAcceptAlerts=true capability, the OS-level alerts 
        // for location, notifications, etc. will be automatically accepted during app launch.

        // Allow app to fully launch and settle on the first screen
        await WaitUtils.pause(5000);

        // Click on "Skip for Now" if it's present
        // Using a robust XPath to find elements containing the text
        const skipButton = await $('//*[contains(@text, "Skip for Now") or contains(@content-desc, "Skip for Now") or contains(@label, "Skip for Now")]');

        const isSkipVisible = await skipButton.isDisplayed().catch(() => false);
        if (isSkipVisible) {
            console.log('👆 Found "Skip for Now". Tapping it...');
            await skipButton.click();
            await WaitUtils.pause(3000); // Wait for transition after skipping
        } else {
            console.log('ℹ️ "Skip for Now" not found. Assuming we are already on the home screen.');
        }

        // Validate visible texts on the home screen
        console.log('\n🔍 Validating all visible texts on the Home Screen:');

        // Find all elements that have some text value
        const textElements = await $$('//*[@text != "" or @content-desc != ""]');

        const visibleTexts: string[] = [];

        for (const el of textElements) {
            try {
                const isDisplayed = await el.isDisplayed();
                if (isDisplayed) {
                    const text = await el.getText();
                    const contentDesc = await el.getAttribute('content-desc');

                    const finalStr = text || contentDesc;
                    if (finalStr && finalStr.trim().length > 0 && !visibleTexts.includes(finalStr.trim())) {
                        visibleTexts.push(finalStr.trim());
                        console.log(`   📝 Found text: "${finalStr.trim()}"`);
                    }
                }
            } catch (e) {
                // Stale element reference or element not interactable, skip
            }
        }

        console.log(`\n✅ Total unique texts found: ${visibleTexts.length}`);
        expect(visibleTexts.length).toBeGreaterThan(0);

        // Optional: Add specific text validations here if you know exactly what should be on the home screen
        // expect(visibleTexts).toContain('Welcome');
    });
});
