import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing authentication
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Verify login page is loaded
    await expect(page).toHaveTitle(/登录/);
    await expect(page.locator('h1')).toContainText('登录');

    // Fill in login form
    await page.fill('[data-testid="username-input"]', 'testuser');
    await page.fill('[data-testid="password-input"]', 'password123');

    // Submit form
    await page.click('[data-testid="login-button"]');

    // Wait for navigation to dashboard
    await page.waitForURL('/dashboard');

    // Verify successful login
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible();
    await expect(page.locator('[data-testid="welcome-message"]')).toContainText('欢迎');
  });

  test('should show error message with invalid credentials', async ({ page }) => {
    await page.goto('/login');

    // Fill in invalid credentials
    await page.fill('[data-testid="username-input"]', 'wronguser');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');

    // Submit form
    await page.click('[data-testid="login-button"]');

    // Verify error message
    await expect(page.locator('.ant-message-error')).toBeVisible();
    await expect(page.locator('.ant-message-error')).toContainText('登录失败');

    // Verify still on login page
    await expect(page).toHaveURL('/login');
  });

  test('should validate required fields', async ({ page }) => {
    await page.goto('/login');

    // Try to submit without filling fields
    await page.click('[data-testid="login-button"]');

    // Verify validation errors
    await expect(page.locator('.ant-form-item-explain-error')).toHaveCount(2);
    await expect(page.locator('text=请输入用户名')).toBeVisible();
    await expect(page.locator('text=请输入密码')).toBeVisible();
  });

  test('should remember user when checkbox is checked', async ({ page }) => {
    await page.goto('/login');

    // Fill in credentials and check remember me
    await page.fill('[data-testid="username-input"]', 'testuser');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.check('[data-testid="remember-checkbox"]');

    // Submit form
    await page.click('[data-testid="login-button"]');

    // Wait for navigation
    await page.waitForURL('/dashboard');

    // Navigate back to login page
    await page.goto('/login');

    // Verify username is remembered
    await expect(page.locator('[data-testid="username-input"]')).toHaveValue('testuser');
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', 'testuser');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');

    // Click user avatar to open dropdown
    await page.click('[data-testid="user-avatar"]');

    // Click logout
    await page.click('[data-testid="logout-button"]');

    // Verify redirected to login page
    await page.waitForURL('/login');
    await expect(page).toHaveURL('/login');

    // Verify localStorage is cleared
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});

test.describe('Protected Routes', () => {
  test('should redirect to login when accessing protected route without authentication', async ({ page }) => {
    // Try to access dashboard without login
    await page.goto('/dashboard');

    // Should be redirected to login
    await page.waitForURL('/login');
    await expect(page).toHaveURL('/login');
  });

  test('should allow access to protected route with valid authentication', async ({ page }) => {
    // Set up authentication
    await page.evaluate(() => {
      localStorage.setItem('token', 'valid-test-token');
      localStorage.setItem('userInfo', JSON.stringify({
        id: '1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'admin',
      }));
    });

    // Navigate to protected route
    await page.goto('/dashboard');

    // Should be able to access dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="dashboard-content"]')).toBeVisible();
  });
});

test.describe('Responsive Design', () => {
  test('should work correctly on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/login');

    // Verify mobile layout
    await expect(page.locator('.login-container')).toHaveCSS('padding', '16px');

    // Fill and submit form
    await page.fill('[data-testid="username-input"]', 'testuser');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');

    await page.waitForURL('/dashboard');

    // Verify mobile dashboard layout
    await expect(page.locator('[data-testid="mobile-sidebar"]')).toBeVisible();
    await expect(page.locator('[data-testid="desktop-sidebar"]')).not.toBeVisible();
  });

  test('should work correctly on tablet devices', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });

    await page.goto('/login');

    // Verify tablet layout
    await expect(page.locator('.login-container')).toBeVisible();

    // Test form interaction
    await page.fill('[data-testid="username-input"]', 'testuser');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');

    await page.waitForURL('/dashboard');

    // Verify tablet dashboard layout
    await expect(page.locator('[data-testid="sidebar"]')).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should be accessible with keyboard navigation', async ({ page }) => {
    await page.goto('/login');

    // Test keyboard navigation
    await page.keyboard.press('Tab'); // Focus username input
    await expect(page.locator('[data-testid="username-input"]')).toBeFocused();

    await page.keyboard.press('Tab'); // Focus password input
    await expect(page.locator('[data-testid="password-input"]')).toBeFocused();

    await page.keyboard.press('Tab'); // Focus remember checkbox
    await expect(page.locator('[data-testid="remember-checkbox"]')).toBeFocused();

    await page.keyboard.press('Tab'); // Focus login button
    await expect(page.locator('[data-testid="login-button"]')).toBeFocused();
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/login');

    // Check ARIA labels
    await expect(page.locator('[data-testid="username-input"]')).toHaveAttribute('aria-label', '用户名');
    await expect(page.locator('[data-testid="password-input"]')).toHaveAttribute('aria-label', '密码');
    await expect(page.locator('[data-testid="login-button"]')).toHaveAttribute('aria-label', '登录');
  });
});
