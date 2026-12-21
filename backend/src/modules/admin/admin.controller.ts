import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { AdminService } from './admin.service';

@Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ── 1. Master Dashboard & Parlour Dashboard ────────────────────────────────
  @Get('dashboard/overview')
  async getMasterDashboard(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.getMasterOverview(tenantId) };
  }

  @Get('parlour/dashboard')
  async getParlourDashboard(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.getParlourDashboard(tenantId) };
  }

  // ── 2. Parlour Categories, Services & Price Options CRUD ───────────────────
  @Get('parlour/categories')
  async listCategories(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listServiceCategories(tenantId) };
  }

  @Post('parlour/categories')
  async createCategory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createServiceCategory(tenantId, body) };
  }

  @Patch('parlour/categories/:id')
  async updateCategory(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateServiceCategory(tenantId, id, body) };
  }

  @Delete('parlour/categories/:id')
  async deleteCategory(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteServiceCategory(tenantId, id) };
  }

  @Get('parlour/services')
  async listServices(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listServices(tenantId) };
  }

  @Post('parlour/services')
  async createService(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createService(tenantId, body) };
  }

  @Patch('parlour/services/:id')
  async updateService(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateService(tenantId, id, body) };
  }

  @Delete('parlour/services/:id')
  async deleteService(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteService(tenantId, id) };
  }

  // ── 2b. Parlour Packages / Plans CRUD ─────────────────────────────────────
  @Get('parlour/packages')
  async listPackages(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listPackages(tenantId) };
  }

  @Post('parlour/packages')
  async createPackage(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createPackage(tenantId, body) };
  }

  @Patch('parlour/packages/:id')
  async updatePackage(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updatePackage(tenantId, id, body) };
  }

  @Delete('parlour/packages/:id')
  async deletePackage(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deletePackage(tenantId, id) };
  }

  // ── 3. Parlour Offers CRUD (No Coupons, From-To Date Auto Expiry) ──────────
  @Get('parlour/offers')
  async listOffers(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listOffers(tenantId) };
  }

  @Post('parlour/offers')
  async createOffer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createOffer(tenantId, body) };
  }

  @Patch('parlour/offers/:id')
  async updateOffer(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateOffer(tenantId, id, body) };
  }

  @Delete('parlour/offers/:id')
  async deleteOffer(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteOffer(tenantId, id) };
  }

  // ── 4. Parlour Products CRUD ───────────────────────────────────────────────
  @Get('parlour/products')
  async listProducts(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listProducts(tenantId) };
  }

  @Post('parlour/products')
  async createProduct(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createProduct(tenantId, body) };
  }

  @Patch('parlour/products/:id')
  async updateProduct(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateProduct(tenantId, id, body) };
  }

  @Delete('parlour/products/:id')
  async deleteProduct(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteProduct(tenantId, id) };
  }

  // ── 5. Parlour Customers CRM CRUD ──────────────────────────────────────────
  @Get('parlour/customers')
  async listCustomers(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listCustomers(tenantId) };
  }

  @Get('parlour/customers/:id/history')
  async getCustomerHistory(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.getCustomerHistory(tenantId, id) };
  }

  @Post('parlour/customers')
  async createCustomer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createCustomer(tenantId, body) };
  }

  @Patch('parlour/customers/:id')
  async updateCustomer(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateCustomer(tenantId, id, body) };
  }

  @Delete('parlour/customers/:id')
  async deleteCustomer(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteCustomer(tenantId, id) };
  }

  // ── 6. Parlour POS Sell + Bills & Payments ─────────────────────────────────
  @Post('parlour/sell')
  async sellItems(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createSellBill(tenantId, body) };
  }

  @Get('parlour/bills')
  async listBills(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listBills(tenantId) };
  }

  @Patch('parlour/bills/:id/payment')
  async updateBillPayment(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateBillPayment(tenantId, id, body) };
  }

  @Delete('parlour/bills/:id')
  async deleteBill(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteBill(tenantId, id) };
  }

  // ── 7. Parlour Inquiries CRUD & Conversion ─────────────────────────────────
  @Get('parlour/inquiries')
  async listInquiries(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listInquiries(tenantId) };
  }

  @Post('parlour/inquiries')
  async createInquiry(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createInquiry(tenantId, body) };
  }

  @Patch('parlour/inquiries/:id')
  async updateInquiry(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateInquiry(tenantId, id, body) };
  }

  @Post('parlour/inquiries/:id/convert-customer')
  async convertInquiryToCustomer(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.convertInquiryToCustomer(tenantId, id) };
  }

  @Delete('parlour/inquiries/:id')
  async deleteInquiry(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteInquiry(tenantId, id) };
  }

  // ── 8. Parlour Gallery (Cloud Photos & Videos + YouTube) ───────────────────
  @Get('parlour/gallery')
  async listParlourGallery(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listParlourGallery(tenantId) };
  }

  @Post('parlour/gallery')
  async addParlourGalleryItem(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.addParlourGalleryItem(tenantId, body) };
  }

  @Patch('parlour/gallery/:id')
  async updateParlourGalleryItem(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateParlourGalleryItem(tenantId, id, body) };
  }

  @Delete('parlour/gallery/:id')
  async deleteParlourGalleryItem(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteParlourGalleryItem(tenantId, id) };
  }

  // ── 9. Parlour Accessories & Equipment Expense CRUD ───────────────────────
  @Get('parlour/accessories')
  async listAccessories(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listAccessories(tenantId) };
  }

  @Post('parlour/accessories')
  async createAccessory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createAccessory(tenantId, body) };
  }

  @Patch('parlour/accessories/:id')
  async updateAccessory(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updateAccessory(tenantId, id, body) };
  }

  @Delete('parlour/accessories/:id')
  async deleteAccessory(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deleteAccessory(tenantId, id) };
  }

  // ── 10. Parlour Purchase Needs & Maintenance Tracker CRUD ─────────────────
  @Get('parlour/purchases')
  async listPurchases(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.listPurchases(tenantId) };
  }

  @Post('parlour/purchases')
  async createPurchase(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createPurchase(tenantId, body) };
  }

  @Patch('parlour/purchases/:id')
  async updatePurchase(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.adminService.updatePurchase(tenantId, id, body) };
  }

  @Delete('parlour/purchases/:id')
  async deletePurchase(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.deletePurchase(tenantId, id) };
  }
}
