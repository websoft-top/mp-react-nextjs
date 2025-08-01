import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup...');

  // Launch browser for setup
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // Wait for the application to be ready
    console.log('⏳ Waiting for application to be ready...');
    await page.goto('http://localhost:3000');
    
    // Wait for the page to load completely
    await page.waitForLoadState('networkidle');
    
    // Check if the application is running
    const title = await page.title();
    console.log(`📄 Application title: ${title}`);

    // Setup test data if needed
    await setupTestData(page);

    console.log('✅ Global setup completed successfully');
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

async function setupTestData(page: any) {
  console.log('🔧 Setting up test data...');

  try {
    // Create test user if needed
    await page.evaluate(() => {
      // Setup localStorage with test data
      localStorage.setItem('e2e-test-mode', 'true');
      
      // Setup test user data
      const testUser = {
        id: 'test-user-1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'admin',
        avatar: '/avatar.jpg',
        permissions: ['read', 'write', 'delete'],
      };
      
      localStorage.setItem('test-user', JSON.stringify(testUser));
    });

    console.log('✅ Test data setup completed');
  } catch (error) {
    console.error('❌ Test data setup failed:', error);
    // Don't throw here, as test data setup is optional
  }
}

export default globalSetup;
