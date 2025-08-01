import { chromium, FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global teardown...');

  // Launch browser for cleanup
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // Navigate to application
    await page.goto('http://localhost:3000');
    
    // Clean up test data
    await cleanupTestData(page);

    console.log('✅ Global teardown completed successfully');
  } catch (error) {
    console.error('❌ Global teardown failed:', error);
    // Don't throw here, as cleanup failures shouldn't fail the test suite
  } finally {
    await browser.close();
  }
}

async function cleanupTestData(page: any) {
  console.log('🗑️ Cleaning up test data...');

  try {
    // Clear test data from localStorage
    await page.evaluate(() => {
      // Remove test-specific data
      localStorage.removeItem('e2e-test-mode');
      localStorage.removeItem('test-user');
      localStorage.removeItem('test-token');
      
      // Clear any other test artifacts
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('test-')) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
    });

    console.log('✅ Test data cleanup completed');
  } catch (error) {
    console.error('❌ Test data cleanup failed:', error);
  }
}

export default globalTeardown;
