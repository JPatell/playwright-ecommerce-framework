/**
 * SidebarComponent - Sidebar/hamburger menu component
 */
class SidebarComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    
    // Selectors
    this.selectors = {
      menuButton: '#react-burger-menu-btn',
      closeButton: '#react-burger-cross-btn',
      menuWrap: '.bm-menu-wrap',
      menuContainer: '.bm-menu',
      menuItemList: '.bm-item-list',
      
      // Menu items
      allItemsLink: '#inventory_sidebar_link',
      aboutLink: '#about_sidebar_link',
      logoutLink: '#logout_sidebar_link',
      resetLink: '#reset_sidebar_link',
    };
  }

  /**
   * Open the sidebar menu
   */
  async open() {
    await this.page.locator(this.selectors.menuButton).click();
    // Wait for menu animation
    await this.page.locator(this.selectors.menuContainer).waitFor({ state: 'visible' });
  }

  /**
   * Close the sidebar menu
   */
  async close() {
    await this.page.locator(this.selectors.closeButton).click();
    // Wait for menu to close
    await this.page.locator(this.selectors.menuContainer).waitFor({ state: 'hidden' });
  }

  /**
   * Check if sidebar is open
   * @returns {Promise<boolean>}
   */
  async isOpen() {
    // Check if the menu container is visible
    return await this.page.locator(this.selectors.menuContainer).isVisible();
  }

  /**
   * Click on All Items link
   */
  async clickAllItems() {
    await this.page.locator(this.selectors.allItemsLink).click();
  }

  /**
   * Click on About link
   */
  async clickAbout() {
    await this.page.locator(this.selectors.aboutLink).click();
  }

  /**
   * Click on Logout link
   */
  async clickLogout() {
    await this.page.locator(this.selectors.logoutLink).click();
  }

  /**
   * Click on Reset App State link
   */
  async clickResetAppState() {
    await this.page.locator(this.selectors.resetLink).click();
  }

  /**
   * Logout from application
   */
  async logout() {
    await this.open();
    await this.clickLogout();
  }

  /**
   * Reset app state and close menu
   */
  async resetAppState() {
    await this.open();
    await this.clickResetAppState();
    await this.close();
  }

  /**
   * Navigate to all items
   */
  async goToAllItems() {
    await this.open();
    await this.clickAllItems();
  }

  /**
   * Navigate to about page
   */
  async goToAbout() {
    await this.open();
    await this.clickAbout();
  }

  /**
   * Get all menu item texts
   * @returns {Promise<string[]>}
   */
  async getMenuItems() {
    await this.open();
    const items = await this.page.locator('.bm-item-list a').allTextContents();
    await this.close();
    return items;
  }

  /**
   * Verify all menu items are present
   * @returns {Promise<boolean>}
   */
  async verifyMenuItems() {
    await this.open();
    
    const allItemsVisible = await this.page.locator(this.selectors.allItemsLink).isVisible();
    const aboutVisible = await this.page.locator(this.selectors.aboutLink).isVisible();
    const logoutVisible = await this.page.locator(this.selectors.logoutLink).isVisible();
    const resetVisible = await this.page.locator(this.selectors.resetLink).isVisible();
    
    await this.close();
    
    return allItemsVisible && aboutVisible && logoutVisible && resetVisible;
  }
}

module.exports = { SidebarComponent };
