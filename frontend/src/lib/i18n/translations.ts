export type Locale = 'en' | 'ar';

export type TranslationKey =
  | 'app.name'
  | 'app.tagline'
  /* ── Navigation ─────────────────────────────────────────────────────── */
  | 'nav.dashboard'
  | 'nav.planning'
  | 'nav.budgets'
  | 'nav.forecasts'
  | 'nav.scenarios'
  | 'nav.productionPlanning'
  | 'nav.headcountPlans'
  | 'nav.reportsAnalysis'
  | 'nav.reports'
  | 'nav.varianceAnalysis'
  | 'nav.yearComparison'
  | 'nav.operations'
  | 'nav.inventory'
  | 'nav.approvals'
  | 'nav.promotions'
  | 'nav.rawMaterialPrices'
  | 'nav.excelImports'
  | 'nav.excelIntegration'
  | 'nav.actualImports'
  | 'nav.connections'
  | 'nav.importMappings'
  | 'nav.exchangeRates'
  | 'nav.masterData'
  | 'nav.companies'
  | 'nav.sites'
  | 'nav.units'
  | 'nav.accounts'
  | 'nav.costCenters'
  | 'nav.productCategories'
  | 'nav.suppliers'
  | 'nav.customers'
  | 'nav.customerSectors'
  | 'nav.customerPriceLists'
  | 'nav.customerMonthlyDiscounts'
  | 'nav.sectorMonthlyDiscounts'
  | 'nav.products'
  | 'nav.materials'
  | 'nav.bomRecipes'
  | 'nav.systemControl'
  | 'nav.kpiTargets'
  | 'nav.notificationRules'
  | 'nav.auditLogs'
  | 'nav.settings'
  | 'nav.users'
  | 'nav.tenants'
  | 'nav.roles'
  | 'nav.overview'
  | 'nav.modules'
  | 'nav.notifications'
  | 'nav.approve'
  /* ── Common ──────────────────────────────────────────────────────────── */
  | 'common.search'
  | 'common.save'
  | 'common.saveChanges'
  | 'common.cancel'
  | 'common.delete'
  | 'common.edit'
  | 'common.view'
  | 'common.create'
  | 'common.update'
  | 'common.close'
  | 'common.confirm'
  | 'common.yes'
  | 'common.no'
  | 'common.loading'
  | 'common.error'
  | 'common.success'
  | 'common.saving'
  | 'common.retry'
  | 'common.noData'
  | 'common.noResults'
  | 'common.actions'
  | 'common.status'
  | 'common.name'
  | 'common.email'
  | 'common.phone'
  | 'common.type'
  | 'common.active'
  | 'common.inactive'
  | 'common.all'
  | 'common.filter'
  | 'common.clear'
  | 'common.export'
  | 'common.exportFailed'
  | 'common.import'
  | 'common.download'
  | 'common.upload'
  | 'common.back'
  | 'common.next'
  | 'common.previous'
  | 'common.page'
  | 'common.of'
  | 'common.showing'
  | 'common.to'
  | 'common.entries'
  | 'common.total'
  | 'common.id'
  | 'common.code'
  | 'common.description'
  | 'common.notes'
  | 'common.date'
  | 'common.from'
  | 'common.selectCompany'
  | 'common.noCompany'
  | 'common.signOut'
  | 'common.signIn'
  | 'common.password'
  | 'common.tenantId'
  | 'common.tenantIdHint'
  | 'common.emailPlaceholder'
  | 'common.passwordPlaceholder'
  | 'common.language'
  | 'common.theme'
  | 'common.light'
  | 'common.dark'
  | 'common.system'
  | 'common.currency'
  | 'common.notifications'
  | 'common.unread'
  | 'common.noUnreadAlerts'
  | 'common.everythingRunning'
  | 'common.markAsRead'
  | 'common.timeAgo.justNow'
  | 'common.timeAgo.minutesAgo'
  | 'common.timeAgo.hoursAgo'
  | 'common.timeAgo.daysAgo'
  | 'common.timeAgo.monthsAgo'
  | 'common.viewAllAlerts'
  | 'common.confirmDelete'
  | 'common.confirmDeleteMessage'
  | 'common.cancelDelete'
  | 'common.createdSuccess'
  | 'common.updatedSuccess'
  | 'common.deletedSuccess'
  | 'common.deleteFailed'
  | 'common.importSuccess'
  | 'common.required'
  | 'common.invalidEmail'
  | 'common.minLength'
  | 'common.installApp'
  | 'common.installAppDescription'
  | 'common.install'
  | 'common.notNow'
  | 'common.records'
  | 'common.importFrom'
  | 'common.exportTo'
  | 'common.viewDetails'
  | 'common.remove'
  | 'common.add'
  | 'common.duplicate'
  | 'common.archive'
  | 'common.restore'
  | 'common.select'
  | 'common.optional'
  | 'common.allMonths'
  | 'common.allSites'
  | 'common.allProducts'
  | 'common.allCustomers'
  | 'common.allAccounts'
  | 'common.unknown'
  | 'common.noActiveCompany'
  | 'common.noActiveCompanyDesc'
  | 'common.selectCompanyFromSidebar'
  | 'common.fiscalYear'
  | 'common.periodType'
  | 'common.version'
  | 'common.amount'
  | 'common.quantity'
  | 'common.unitPrice'
  | 'common.month'
  | 'common.year'
  | 'common.recordsFound'
  | 'common.days'
  | 'common.items'
  | 'common.period'
  | 'common.region'
  | 'common.address'
  | 'common.startDate'
  | 'common.endDate'
  | 'common.budget'
  | 'common.cost'
  | 'common.revenue'
  | 'common.updateAvailable'
  /* ── Status ──────────────────────────────────────────────────────────── */
  | 'status.success'
  | 'status.warning'
  | 'status.danger'
  | 'status.info'
  | 'status.active'
  | 'status.inactive'
  | 'status.pending'
  | 'status.approved'
  | 'status.rejected'
  | 'status.draft'
  | 'status.submitted'
  | 'status.validated'
  | 'status.posted'
  | 'status.locked'
  | 'fiscalLock.locked'
  | 'fiscalLock.notAllowed'
  | 'fiscalLock.overrideReasonRequired'
  | 'fiscalLock.overrideAndContinue'
  | 'status.failed'
  | 'status.completed'
  | 'status.processing'
  /* ── Account types ──────────────────────────────────────────────────── */
  | 'accountType.revenue'
  | 'accountType.expense'
  | 'accountType.asset'
  | 'accountType.liability'
  | 'accountType.equity'
  /* ── Entity types ────────────────────────────────────────────────────── */
  | 'entityType.user'
  | 'entityType.company'
  | 'entityType.tenant'
  | 'entityType.bomRecipe'
  | 'entityType.budgetCycle'
  | 'entityType.forecastCycle'
  | 'entityType.scenario'
  | 'entityType.actualImport'
  | 'entityType.account'
  | 'entityType.site'
  /* ── Actions ──────────────────────────────────────────────────────────── */
  | 'action.login'
  | 'action.update'
  | 'action.delete'
  | 'action.create'
  | 'action.statusChange'
  /* ── Site types ───────────────────────────────────────────────────────── */
  | 'siteType.factory'
  | 'siteType.branch'
  | 'siteType.warehouse'
  | 'siteType.office'
  | 'siteType.other'
  /* ── Source values ────────────────────────────────────────────────────── */
  | 'source.manual'
  | 'source.api'
  | 'source.import'
  /* ── Employment types ─────────────────────────────────────────────────── */
  | 'employmentType.fullTime'
  | 'employmentType.partTime'
  | 'employmentType.contract'
  | 'employmentType.seasonal'
  /* ── Unit names ───────────────────────────────────────────────────────── */
  | 'unit.kilogram'
  | 'unit.liter'
  | 'unit.metricTon'
  | 'unit.piece'
  /* ── Extended settings (account / tax / e-invoice) ──────────────────── */
  | 'common.enabled'
  | 'common.disabled'
  | 'settings.myAccount'
  | 'settings.myAccountDesc'
  | 'settings.phone'
  | 'settings.saveProfile'
  | 'settings.changePassword'
  | 'settings.currentPassword'
  | 'settings.newPassword'
  | 'settings.confirmPassword'
  | 'settings.passwordTooShort'
  | 'settings.passwordMismatch'
  | 'settings.passwordChanged'
  | 'settings.showPasswords'
  | 'settings.hidePasswords'
  | 'settings.showTour'
  | 'settings.companyTax'
  | 'settings.companyTaxDesc'
  | 'settings.legalName'
  | 'settings.taxNumber'
  | 'settings.commercialReg'
  | 'settings.country'
  | 'settings.governorate'
  | 'settings.city'
  | 'settings.postalCode'
  | 'settings.address'
  | 'settings.einvoice'
  | 'settings.einvoiceDesc'
  | 'settings.einvoiceEnabled'
  | 'settings.einvoiceEnv'
  | 'settings.envSandbox'
  | 'settings.envProduction'
  | 'settings.etaConfig'
  | 'settings.activityCode'
  | 'settings.branchCode'
  | 'settings.invoiceTypes'
  | 'settings.typeCode'
  | 'settings.typeName'
  | 'settings.addType'
  /* ── Known names ──────────────────────────────────────────────────────── */
  | 'company.nileFreshRetailChain'
  | 'company.iDiibiManufacturingCo'
  | 'company.foodCompany'
  | 'costCenter.administration'
  | 'costCenter.productionDept'
  | 'costCenter.salesAndMarketing'
  /* ── Forecast methods ───────────────────────────────────────────────── */
  | 'forecastMethod.manual'
  | 'forecastMethod.rolling'
  | 'forecastMethod.driverBased'
  | 'forecastMethod.aiAssisted'
  | 'forecastMethod.seasonalAdjusted'
  | 'forecastMethod.hybrid'
  /* ── Scenario subtypes ──────────────────────────────────────────────── */
  | 'scenarioSubtype.increaseMaterialPrices'
  | 'scenarioSubtype.currencyRateChange'
  | 'scenarioSubtype.demandDecrease'
  | 'scenarioSubtype.branchExpansion'
  /* ── Scenario default names ─────────────────────────────────────────── */
  | 'scenarioDefaultName.increaseMaterialPrices'
  | 'scenarioDefaultName.currencyRateChange'
  | 'scenarioDefaultName.demandDecrease'
  | 'scenarioDefaultName.branchExpansion'
  /* ── Period types ───────────────────────────────────────────────────── */
  | 'periodType.annual'
  | 'periodType.quarterly'
  | 'periodType.monthly'
  /* ── Connection types ───────────────────────────────────────────────── */
  | 'connectionType.oracle'
  | 'connectionType.sap'
  | 'connectionType.erp'
  | 'connectionType.pms'
  | 'connectionType.odoo'
  | 'connectionType.pos'
  | 'connectionType.woocommerce'
  | 'connectionType.restApi'
  | 'connectionType.sftp'
  | 'connectionType.custom'
  /* ── Import types ───────────────────────────────────────────────────── */
  | 'importType.sales'
  | 'importType.expenses'
  | 'importType.production'
  | 'importType.inventory'
  | 'importType.gl'
  | 'importType.cashflow'
  | 'importType.payroll'
  /* ── Sync schedules ─────────────────────────────────────────────────── */
  | 'syncSchedule.manual'
  | 'syncSchedule.hourly'
  | 'syncSchedule.daily'
  | 'syncSchedule.weekly'
  | 'syncSchedule.monthly'
  /* ── Source systems ─────────────────────────────────────────────────── */
  | 'sourceSystem.excel'
  | 'sourceSystem.oracle'
  | 'sourceSystem.sap'
  | 'sourceSystem.erp'
  | 'sourceSystem.pms'
  | 'sourceSystem.odoo'
  | 'sourceSystem.pos'
  | 'sourceSystem.woocommerce'
  | 'sourceSystem.manual'
  | 'sourceSystem.api'
  | 'sourceSystem.custom'
  /* ── Trigger types ──────────────────────────────────────────────────── */
  | 'triggerType.variancePct'
  | 'triggerType.varianceAmount'
  | 'triggerType.kpiBreach'
  | 'triggerType.budgetApproval'
  | 'triggerType.forecastApproval'
  | 'triggerType.importFailed'
  /* ── Driver types ───────────────────────────────────────────────────── */
  | 'driverType.headcount'
  | 'driverType.unitsSold'
  | 'driverType.sqFt'
  | 'driverType.customers'
  | 'driverType.transactions'
  /* ── Report types ───────────────────────────────────────────────────── */
  | 'reportType.pl'
  | 'reportType.cashflow'
  | 'reportType.grossMargin'
  | 'reportType.netProfit'
  | 'reportType.budgetVsActual'
  | 'reportType.forecastAccuracy'
  | 'reportType.productProfitability'
  | 'reportType.branchProfitability'
  | 'reportType.factoryCosting'
  | 'reportType.inventoryCoverage'
  | 'reportType.slowMovingItems'
  | 'reportType.wastageAnalysis'
  | 'reportType.customerProfitability'
  | 'reportType.productCostVariance'
  | 'reportType.productionCapacity'
  | 'reportType.cashFlowForecast'
  /* ── Report categories ──────────────────────────────────────────────── */
  | 'reportCategory.financial'
  | 'reportCategory.performance'
  | 'reportCategory.operations'
  /* ── Dashboard page ─────────────────────────────────────────────────── */
  | 'page.dashboard.title'
  | 'page.dashboard.revenue'
  | 'page.dashboard.expenses'
  | 'page.dashboard.grossProfit'
  | 'page.dashboard.netProfit'
  | 'page.dashboard.cashBalance'
  | 'page.dashboard.budgetUtilization'
  | 'page.dashboard.forecastAccuracy'
  | 'page.dashboard.topProducts'
  | 'page.dashboard.topCustomers'
  | 'page.dashboard.topBranches'
  | 'page.dashboard.revenueTrend'
  | 'page.dashboard.expensesTrend'
  | 'page.dashboard.grossProfitTrend'
  | 'page.dashboard.netProfitTrend'
  | 'page.dashboard.cashBalanceTrend'
  | 'page.dashboard.financialOverview'
  | 'page.dashboard.ytdLabel'
  | 'page.dashboard.latestLabel'
  | 'page.dashboard.actualLabel'
  | 'page.dashboard.budgetLabel'
  | 'page.dashboard.forecastLabel'
  | 'page.dashboard.netProfitDesc'
  | 'page.dashboard.budgetUtilDesc'
  | 'page.dashboard.forecastAccDesc'
  | 'page.dashboard.expensesYtd'
  | 'page.dashboard.revenueYtd'
  | 'page.dashboard.grossProfitYtd'
  | 'page.dashboard.cashBalanceLatest'
  | 'page.dashboard.trendDataEmptyTitle'
  | 'page.dashboard.trendDataEmptyDesc'
  | 'page.dashboard.noDataYet'
  | 'page.dashboard.noCompanyTitle'
  | 'page.dashboard.noCompanyDesc'
  | 'page.dashboard.refreshing'
  | 'page.dashboard.executiveSummary'
  | 'page.dashboard.ebitda'
  | 'page.dashboard.operatingProfit'
  | 'page.dashboard.cashFlow'
  | 'page.dashboard.workingCapital'
  | 'page.dashboard.accountsReceivable'
  | 'page.dashboard.accountsPayable'
  | 'page.dashboard.inventoryValue'
  | 'page.dashboard.inventoryCoverage'
  | 'page.dashboard.productionCost'
  | 'page.dashboard.manufacturingCost'
  | 'page.dashboard.totalBudget'
  | 'page.dashboard.actualCost'
  | 'page.dashboard.remainingBudget'
  | 'page.dashboard.totalIncome'
  | 'page.dashboard.totalCustomers'
  | 'page.dashboard.totalSuppliers'
  | 'page.dashboard.totalProducts'
  | 'page.dashboard.totalMaterials'
  | 'page.dashboard.totalUsers'
  | 'page.dashboard.pendingApprovals'
  | 'page.dashboard.notificationCount'
  | 'page.dashboard.failedImports'
  | 'page.dashboard.successfulImports'
  | 'page.dashboard.exchangeRates'
  | 'page.dashboard.marketOverview'
  | 'page.dashboard.lastSync'
  | 'page.dashboard.staleRates'
  | 'page.dashboard.staleRatesDesc'
  | 'page.dashboard.dailyChange'
  | 'page.dashboard.vsPreviousYear'
  | 'page.dashboard.vsPreviousMonth'
  | 'page.dashboard.kpiSectionLabel'
  | 'page.dashboard.revenueVsExpense'
  | 'page.dashboard.budgetVsActual'
  | 'page.dashboard.profitabilityTrend'
  | 'page.dashboard.monthlyComparison'
  | 'page.dashboard.days'
  | 'page.dashboard.financialPerformance'
  | 'page.dashboard.planningForecast'
  | 'page.dashboard.operations'
  | 'page.dashboard.alertsActions'
  | 'page.dashboard.moduleSummary'
  | 'page.dashboard.noActiveAlerts'
  | 'page.dashboard.moduleCompanies'
  | 'page.dashboard.moduleSites'
  | 'page.dashboard.moduleUsers'
  | 'page.dashboard.moduleProducts'
  | 'page.dashboard.moduleMaterials'
  | 'page.dashboard.moduleSuppliers'
  | 'page.dashboard.moduleCustomers'
  | 'page.dashboard.moduleBoms'
  | 'page.dashboard.moduleBudgets'
  | 'page.dashboard.moduleForecasts'
  | 'page.dashboard.moduleActuals'
  | 'page.dashboard.moduleScenarios'
  | 'page.dashboard.moduleAuditLogs'
  | 'page.dashboard.moduleNotifications'
  | 'page.dashboard.filterBar'
  | 'page.dashboard.periodYtd'
  | 'page.dashboard.periodQ1'
  | 'page.dashboard.periodQ2'
  | 'page.dashboard.periodQ3'
  | 'page.dashboard.periodQ4'
  | 'page.dashboard.periodLast12'
  | 'page.dashboard.lastUpdated'
  /* ── Budgets page ───────────────────────────────────────────────────── */
  | 'page.budgets.title'
  | 'page.budgets.createTitle'
  | 'page.budgets.editTitle'
  | 'page.budgets.description'
  | 'page.budgets.detailDescription'
  | 'page.budgets.fiscalYearLabel'
  | 'page.budgets.periodTypeLabel'
  | 'page.budgets.versionLabel'
  | 'page.budgets.totalBudgetedLabel'
  | 'page.budgets.budgetLinesLabel'
  | 'page.budgets.addLine'
  | 'page.budgets.noLines'
  | 'page.budgets.addBudget'
  | 'page.budgets.importLines'
  | 'page.budgets.searchPlaceholder'
  | 'page.budgets.emptyTitle'
  | 'page.budgets.emptyDesc'
  | 'page.budgets.submitForApproval'
  | 'page.budgets.pendingApproval'
  | 'page.budgets.approve'
  | 'page.budgets.reject'
  | 'page.budgets.lockCycle'
  | 'page.budgets.revertToDraft'
  | 'page.budgets.cycleLocked'
  | 'page.budgets.cycleLockedDesc'
  | 'page.budgets.transitionStatus'
  | 'page.budgets.accountCode'
  | 'page.budgets.accountName'
  | 'page.budgets.rolledUpTotal'
  | 'page.budgets.directTotal'
  | 'page.budgets.site'
  | 'page.budgets.costCenter'
  | 'page.budgets.productCustomerMaterial'
  | 'page.budgets.nameLabel'
  | 'page.budgets.deleteConfirmMsg'
  | 'page.budgets.statusUpdated'
  | 'page.budgets.noLinesDetail'
  | 'page.budgets.noLinesDetailDesc'
  /* ── Forecasts page ─────────────────────────────────────────────────── */
  | 'page.forecasts.title'
  | 'page.forecasts.createTitle'
  | 'page.forecasts.editTitle'
  | 'page.forecasts.description'
  | 'page.forecasts.basePeriodLabel'
  | 'page.forecasts.methodLabel'
  | 'page.forecasts.linkedScenario'
  | 'page.forecasts.none'
  | 'page.forecasts.totalForecasted'
  | 'page.forecasts.forecastLines'
  | 'page.forecasts.addLine'
  | 'page.forecasts.noLines'
  | 'page.forecasts.addForecast'
  | 'page.forecasts.importLines'
  | 'page.forecasts.searchPlaceholder'
  | 'page.forecasts.emptyTitle'
  | 'page.forecasts.emptyDesc'
  | 'page.forecasts.generateLines'
  | 'page.forecasts.approvedDone'
  | 'page.forecasts.approvedDesc'
  | 'page.forecasts.lockedDesc'
  | 'page.forecasts.driverType'
  | 'page.forecasts.deleteConfirmMsg'
  | 'page.forecasts.statusUpdated'
  | 'page.forecasts.noLinesDetail'
  /* ── Scenarios page ─────────────────────────────────────────────────── */
  | 'page.scenarios.title'
  | 'page.scenarios.description'
  | 'page.scenarios.createTitle'
  | 'page.scenarios.editTitle'
  | 'page.scenarios.scenarioModels'
  | 'page.scenarios.simulationPreview'
  | 'page.scenarios.sensitivitySimulator'
  | 'page.scenarios.simulationSetup'
  | 'page.scenarios.baselineType'
  | 'page.scenarios.budgetCycle'
  | 'page.scenarios.forecastCycle'
  | 'page.scenarios.selectCycle'
  | 'page.scenarios.chooseCycle'
  | 'page.scenarios.scenarioModelTemplate'
  | 'page.scenarios.selectTemplate'
  | 'page.scenarios.simulationBlocked'
  | 'page.scenarios.simulationFailed'
  | 'page.scenarios.runSimulation'
  | 'page.scenarios.readyToSimulate'
  | 'page.scenarios.readyToSimulateDesc'
  | 'page.scenarios.baselineAmount'
  | 'page.scenarios.simulatedProjection'
  | 'page.scenarios.simulatedVariance'
  | 'page.scenarios.itemizedVariances'
  | 'page.scenarios.account'
  | 'page.scenarios.month'
  | 'page.scenarios.originalAmt'
  | 'page.scenarios.simulatedAmt'
  | 'page.scenarios.variance'
  | 'page.scenarios.searchPlaceholder'
  | 'page.scenarios.emptyTitle'
  | 'page.scenarios.emptyDesc'
  | 'page.scenarios.addScenario'
  | 'page.scenarios.scenarioName'
  | 'page.scenarios.scenarioType'
  | 'page.scenarios.namePlaceholder'
  | 'page.scenarios.predefinedTemplates'
  | 'page.scenarios.percentageIncrease'
  | 'page.scenarios.percentageDecrease'
  | 'page.scenarios.targetMaterials'
  | 'page.scenarios.fromCurrency'
  | 'page.scenarios.toCurrency'
  | 'page.scenarios.newRate'
  | 'page.scenarios.targetSuppliers'
  | 'page.scenarios.targetAccounts'
  | 'page.scenarios.targetProducts'
  | 'page.scenarios.siteName'
  | 'page.scenarios.annualRevenue'
  | 'page.scenarios.annualExpense'
  | 'page.scenarios.revenueAccount'
  | 'page.scenarios.expenseAccount'
  | 'page.scenarios.saveChanges'
  | 'page.scenarios.createScenario'
  | 'page.scenarios.deleteConfirmMsg'
  | 'page.scenarios.lockedTitle'
  | 'page.scenarios.lockedDesc'
  | 'page.scenarios.noCompanyTitle'
  | 'page.scenarios.noCompanyDesc'
  | 'page.scenarios.records'
  | 'page.scenarios.pleaseSelectCycle'
  | 'page.scenarios.pleaseSelectTemplate'
  | 'page.scenarios.templateNotFound'
  | 'page.scenarios.assumptionsMissing'
  | 'page.scenarios.pctInvalid'
  | 'page.scenarios.currMissing'
  | 'page.scenarios.rateInvalid'
  | 'page.scenarios.siteMissing'
  | 'page.scenarios.revenueMissing'
  | 'page.scenarios.expenseMissing'
  | 'page.scenarios.revAccMissing'
  | 'page.scenarios.expAccMissing'
  | 'page.scenarios.invalidSubtype'
  /* ── AI Scenario Planner ────────────────────────────────────────────── */
  | 'page.scenarios.aiPlanner'
  | 'page.scenarios.generateAiScenario'
  | 'page.scenarios.aiSuggestionsUnavailable'
  | 'page.scenarios.applyToScenario'
  | 'page.scenarios.expectedImpact'
  | 'page.scenarios.recommendedActions'
  | 'page.scenarios.confidence'
  | 'page.scenarios.aiGenerating'
  | 'page.scenarios.aiGenerateFailed'
  | 'page.scenarios.assumptions'
  | 'page.scenarios.simulationInputs'
  /* ── AI Scenario type badges ──────────────────────────────────────────── */
  | 'page.scenarios.typeMaterialCost'
  | 'page.scenarios.typeCurrency'
  | 'page.scenarios.typeDemand'
  | 'page.scenarios.typeExpansion'
  | 'page.scenarios.typeMixed'
  /* ── AI Scenario impact labels ────────────────────────────────────────── */
  | 'page.scenarios.impactRevenue'
  | 'page.scenarios.impactCosts'
  | 'page.scenarios.impactGrossMargin'
  | 'page.scenarios.impactNetProfit'
  | 'page.scenarios.impactCashFlow'
  /* ── Scenario Costing Impact ────────────────────────────────────────── */
  | 'page.scenarios.costingImpact'
  | 'page.scenarios.costingImpactDesc'
  | 'page.scenarios.noCostingData'
  | 'page.scenarios.noCostingDataDesc'
  | 'page.scenarios.before'
  | 'page.scenarios.after'
  | 'page.scenarios.marginChange'
  | 'page.scenarios.affectedProducts'
  | 'page.scenarios.productName'
  | 'page.scenarios.currentMargin'
  | 'page.scenarios.projectedMargin'
  | 'page.scenarios.marginDelta'
  | 'page.scenarios.positiveImpact'
  | 'page.scenarios.negativeImpact'
  | 'page.scenarios.neutralImpact'
  | 'page.scenarios.costingBreakdown'
  | 'page.scenarios.materialCostChange'
  | 'page.scenarios.laborCostChange'
  | 'page.scenarios.overheadCostChange'
  | 'page.scenarios.profitImpact'
  | 'page.scenarios.primaryDriver'
  | 'page.scenarios.comparisonTab'
  | 'page.scenarios.previousYear'
  | 'page.scenarios.currentYear'
  | 'page.scenarios.selectScenario'
  | 'page.scenarios.category'
  /* ── Forecast Costing Summary ────────────────────────────────────────── */
  | 'page.forecasts.costingSummary'
  | 'page.forecasts.costingSummaryDesc'
  | 'page.forecasts.noCostingData'
  | 'page.forecasts.noCostingDataDesc'
  | 'page.forecasts.totalRevenue'
  | 'page.forecasts.totalCOGS'
  | 'page.forecasts.grossMargin'
  | 'page.forecasts.forecastMargin'
  | 'page.forecasts.marginTarget'
  | 'page.forecasts.marginStatus'
  | 'page.forecasts.aboveTarget'
  | 'page.forecasts.belowTarget'
  | 'page.forecasts.onTarget'
  | 'page.forecasts.productMarginBreakdown'
  | 'page.forecasts.topProducts'
  | 'page.forecasts.lowMarginProducts'
  | 'page.forecasts.negativeMarginProducts'
  | 'page.forecasts.costPerUnit'
  | 'page.forecasts.quantity'
  /* ── Year Comparison ────────────────────────────────────────────────── */
  | 'page.yearComparison.title'
  | 'page.yearComparison.description'
  | 'page.yearComparison.currentYear'
  | 'page.yearComparison.previousYear'
  | 'page.yearComparison.selectYears'
  | 'page.yearComparison.revenue'
  | 'page.yearComparison.cogs'
  | 'page.yearComparison.grossProfit'
  | 'page.yearComparison.expenses'
  | 'page.yearComparison.netProfit'
  | 'page.yearComparison.grossMargin'
  | 'page.yearComparison.netMargin'
  | 'page.yearComparison.varianceAmount'
  | 'page.yearComparison.variancePercent'
  | 'page.yearComparison.trend'
  | 'page.yearComparison.trendUp'
  | 'page.yearComparison.trendDown'
  | 'page.yearComparison.trendStable'
  | 'page.yearComparison.statusImproving'
  | 'page.yearComparison.statusDeclining'
  | 'page.yearComparison.statusStable'
  | 'page.yearComparison.monthlyComparison'
  | 'page.yearComparison.productComparison'
  | 'page.yearComparison.overallSummary'
  | 'page.yearComparison.month'
  | 'page.yearComparison.current'
  | 'page.yearComparison.previous'
  | 'page.yearComparison.emptyTitle'
  | 'page.yearComparison.emptyDesc'
  | 'page.yearComparison.noCompanyTitle'
  | 'page.yearComparison.noCompanyDesc'
  | 'page.yearComparison.costLabel'
  | 'page.yearComparison.marginLabel'
  | 'page.yearComparison.revenueLabel'
  | 'page.yearComparison.netProfitLabel'
  /* ── Dashboard Costing Section ───────────────────────────────────────── */
  | 'page.dashboard.costingOverview'
  | 'page.dashboard.costingOverviewDesc'
  | 'page.dashboard.totalProductsCosted'
  | 'page.dashboard.avgGrossMargin'
  | 'page.dashboard.avgNetMargin'
  | 'page.dashboard.totalCostOfGoods'
  | 'page.dashboard.topMarginProducts'
  | 'page.dashboard.lowMarginProducts'
  | 'page.dashboard.costBreakdown'
  | 'page.dashboard.marginTrend'
  | 'page.dashboard.costBreakdownByCategory'
  | 'page.dashboard.rawMaterialCost'
  | 'page.dashboard.packagingCost'
  | 'page.dashboard.laborCost'
  | 'page.dashboard.overheadCost'
  | 'page.dashboard.warehouseCost'
  | 'page.dashboard.freightCost'
  | 'page.dashboard.sellingCost'
  | 'page.dashboard.viewAllProducts'
  | 'page.dashboard.costingDetails'
  /* ── Alert i18n keys ─────────────────────────────────────────────────── */
  | 'alert.costing.forecastNegativeMargin.title'
  | 'alert.costing.forecastNegativeMargin.message'
  | 'alert.costing.forecastLowMargin.title'
  | 'alert.costing.forecastLowMargin.message'
  /* ── Dashboard costing section ─────────────────────────────────────── */
  | 'page.dashboard.costingSectionTitle'
  | 'page.dashboard.costingUnavailable'
  | 'page.dashboard.costingAvgProductCost'
  | 'page.dashboard.costingAvgProductCostTip'
  | 'page.dashboard.costingHighestCostProduct'
  | 'page.dashboard.costingHighestCostProductTip'
  | 'page.dashboard.costingHighCost'
  | 'page.dashboard.costingLowestCostProduct'
  | 'page.dashboard.costingLowestCostProductTip'
  | 'page.dashboard.costingHighestMarginProduct'
  | 'page.dashboard.costingHighestMarginProductTip'
  | 'page.dashboard.costingHighMargin'
  | 'page.dashboard.costingLowestMarginProduct'
  | 'page.dashboard.costingLowestMarginProductTip'
  | 'page.dashboard.costingLowMargin'
  | 'page.dashboard.costingMaterialCost'
  | 'page.dashboard.costingMaterialCostTip'
  | 'page.dashboard.costingPackagingCost'
  | 'page.dashboard.costingPackagingCostTip'
  | 'page.dashboard.costingManufacturingCost'
  | 'page.dashboard.costingManufacturingCostTip'
  | 'page.dashboard.costingWastageRate'
  | 'page.dashboard.costingWastageRateTip'
  | 'page.dashboard.costingHighWaste'
  | 'page.dashboard.costingTrendTitle'
  | 'page.dashboard.costingNoTrendData'
  | 'page.dashboard.costingAvgStandard'
  | 'page.dashboard.costingAvgActual'
  | 'page.dashboard.costingTop10Profitable'
  | 'page.dashboard.costingTop10Loss'
  | 'page.dashboard.costingNoSalesData'
  | 'page.dashboard.costingVarianceTitle'
  | 'page.dashboard.costingVarianceDesc'
  /* ── Reports page ───────────────────────────────────────────────────── */
  | 'page.reports.title'
  | 'page.reports.description'
  | 'page.reports.financialStatements'
  | 'page.reports.performanceVariances'
  | 'page.reports.operationsCosting'
  | 'page.reports.filterFiscalYear'
  | 'page.reports.filterMonth'
  | 'page.reports.filterSite'
  | 'page.reports.filterProduct'
  | 'page.reports.filterCustomer'
  | 'page.reports.recordsRetrieved'
  | 'page.reports.exportCsv'
  | 'page.reports.refresh'
  | 'page.reports.emptyTitle'
  | 'page.reports.emptyDesc'
  | 'page.reports.noCompanyTitle'
  | 'page.reports.noCompanyDesc'
  /* ── Settings page ──────────────────────────────────────────────────── */
  | 'page.settings.title'
  | 'page.settings.description'
  | 'page.settings.companyProfile'
  | 'page.settings.companyProfileDesc'
  | 'page.settings.activeSession'
  | 'page.settings.activeSessionDesc'
  | 'page.settings.companyName'
  | 'page.settings.companyCode'
  | 'page.settings.defaultCurrency'
  | 'page.settings.fiscalYearStart'
  | 'page.settings.selectCurrency'
  | 'page.settings.companyId'
  | 'page.settings.tenantId'
  | 'page.settings.fullName'
  | 'page.settings.emailAddress'
  | 'page.settings.role'
  | 'page.settings.userId'
  | 'page.settings.activeCompanyId'
  | 'page.settings.sessionDisclaimer'
  | 'page.settings.aiIntegration'
  | 'page.settings.aiIntegrationDesc'
  | 'page.settings.configureAi'
  | 'page.settings.discardReload'
  | 'page.settings.saving'
  | 'page.settings.saveChanges'
  | 'page.settings.savedSuccess'
  | 'page.settings.companies'
  | 'page.settings.users'
  | 'page.settings.branches'
  | 'page.settings.unlimited'
  | 'page.settings.dashboardLabel'
  /* ── Other page titles ──────────────────────────────────────────────── */
  | 'page.variance.title'
  | 'page.inventory.title'
  | 'page.approvals.title'
  | 'page.approvals.description'
  | 'page.approvals.all'
  | 'page.approvals.pending'
  | 'page.approvals.approved'
  | 'page.approvals.rejected'
  | 'page.approvals.refresh'
  | 'page.approvals.entityType'
  | 'page.approvals.entityId'
  | 'page.approvals.status'
  | 'page.approvals.requestedBy'
  | 'page.approvals.createdAt'
  | 'page.approvals.noApprovals'
  | 'page.approvals.noApprovalsDesc'
  | 'page.approvals.noApprovalsFriendly'
  | 'page.approvals.viewEntity'
  | 'page.approvals.noFilteredResults'
  | 'page.approvals.confirmApproval'
  | 'page.approvals.rejectRequest'
  | 'page.approvals.confirmApprovalDesc'
  | 'page.approvals.rejectRequestDesc'
  | 'page.approvals.cancel'
  | 'page.approvals.approve'
  | 'page.approvals.reject'
  | 'page.approvals.reasonRequired'
  | 'page.approvals.rejectPlaceholder'
  | 'page.approvals.commentOptional'
  | 'page.approvals.commentPlaceholder'
  | 'page.promotions.title'
  | 'page.rawMaterialPrices.title'
  | 'page.excelIntegration.title'
  | 'page.excelIntegration.description'
  | 'page.excelIntegration.uploadButton'
  | 'page.excelIntegration.dragDrop'
  | 'page.excelIntegration.browse'
  | 'page.excelIntegration.analyzing'
  | 'page.excelIntegration.readyToImport'
  | 'page.excelIntegration.importNow'
  | 'page.excelIntegration.dryRun'
  | 'page.excelIntegration.skipErrors'
  | 'page.excelIntegration.importComplete'
  | 'page.excelIntegration.importFailed'
  | 'page.excelIntegration.rowsInserted'
  | 'page.excelIntegration.rowsFailed'
  | 'page.excelIntegration.duration'
  | 'page.excelIntegration.sheetsDetected'
  | 'page.excelIntegration.warnings'
  | 'page.excelIntegration.noWarnings'
  | 'page.excelIntegration.errors'
  | 'page.excelIntegration.noErrors'
  | 'page.excelIntegration.sheetName'
  | 'page.excelIntegration.module'
  | 'page.excelIntegration.rows'
  | 'page.excelIntegration.status'
  | 'page.excelIntegration.valid'
  | 'page.excelIntegration.invalid'
  | 'page.excelIntegration.duplicate'
  | 'page.excelIntegration.unmappedModule'
  | 'page.excelIntegration.manualMapping'
  | 'page.excelIntegration.backToUpload'
  | 'page.excelIntegration.templateDownloads'
  | 'page.excelIntegration.templateWarning'
  | 'page.excelIntegration.downloadClientWorkbook'
  | 'page.excelIntegration.downloadModuleTemplate'
  | 'page.excelIntegration.importErrorTitle'
  | 'page.excelIntegration.importErrorSubtitle'
  | 'page.excelIntegration.downloadRequiredMaster'
  | 'page.excelIntegration.goToExcelIntegration'
  | 'page.actualImports.title'
  | 'page.companies.title'
  | 'page.sites.title'
  | 'page.units.title'
  | 'page.accounts.title'
  | 'page.costCenters.title'
  | 'page.productCategories.title'
  | 'page.suppliers.title'
  | 'page.customerSectors.title'
  | 'page.customerSectors.description'
  | 'page.customerSectors.emptyTitle'
  | 'page.customerSectors.emptyDescription'
  | 'page.customerSectors.sectorCode'
  | 'page.customerSectors.sectorName'
  | 'page.customerSectors.createSector'
  | 'page.customerPriceLists.title'
  | 'page.customerPriceLists.description'
  | 'page.customerPriceLists.emptyTitle'
  | 'page.customerPriceLists.emptyDescription'
  | 'page.customerPriceLists.priceListName'
  | 'page.customerPriceLists.createPriceList'
  | 'page.customerMonthlyDiscounts.title'
  | 'page.customerMonthlyDiscounts.description'
  | 'page.customerMonthlyDiscounts.emptyTitle'
  | 'page.customerMonthlyDiscounts.emptyDescription'
  | 'page.customerMonthlyDiscounts.createDiscount'
  | 'page.sectorMonthlyDiscounts.title'
  | 'page.sectorMonthlyDiscounts.description'
  | 'page.sectorMonthlyDiscounts.emptyTitle'
  | 'page.sectorMonthlyDiscounts.emptyDescription'
  | 'page.sectorMonthlyDiscounts.createDiscount'
  | 'page.customers.title'
  | 'page.products.title'
  | 'page.materials.title'
  | 'page.bomRecipes.title'
  | 'page.kpiTargets.title'
  | 'page.notificationRules.title'
  | 'page.auditLogs.title'
  | 'page.users.title'
  | 'page.tenants.title'
  | 'page.tenants.description'
  | 'page.tenants.emptyTitle'
  | 'page.tenants.emptyDescription'
  | 'page.tenants.createTenant'
  | 'page.tenants.editTenant'
  | 'page.tenants.tenantName'
  | 'page.tenants.slug'
  | 'page.tenants.slugPlaceholder'
  | 'page.tenants.deleteConfirmMsg'
  | 'page.tenants.accessDenied'
  | 'page.tenants.accessDeniedDesc'
  | 'page.roles.title'
  | 'page.roles.description'
  | 'page.roles.emptyTitle'
  | 'page.roles.emptyDescription'
  | 'page.roles.createRole'
  | 'page.roles.editRole'
  | 'page.roles.roleName'
  | 'page.roles.permissions'
  | 'page.roles.permissionsPlaceholder'
  | 'page.roles.usersCount'
  | 'page.roles.deleteConfirmMsg'
  | 'page.roles.accessDenied'
  | 'page.roles.accessDeniedDesc'
  | 'page.exchangeRates.title'
  | 'page.connections.title'
  | 'page.importMappings.title'
  | 'page.productionPlanning.title'
  | 'page.headcountPlans.title'
  | 'page.modules.title'
  | 'page.notifications.title'
  | 'page.notifications.inboxTab'
  | 'page.notifications.rulesTab'
  | 'page.notifications.description'
  | 'page.notifications.emptyTitle'
  | 'page.notifications.emptyDescription'
  | 'page.notifications.alerts'
  | 'page.notifications.markAllRead'
  | 'page.notifications.archive'
  | 'page.notifications.unreadCount'
  | 'page.notifications.noAlerts'
  | 'page.notifications.noAlertsDesc'
  | 'page.notifications.alertLow'
  | 'page.notifications.alertMedium'
  | 'page.notifications.alertHigh'
  | 'page.notifications.alertCritical'
  | 'page.notifications.categoryBudget'
  | 'page.notifications.categoryInventory'
  | 'page.notifications.categoryApproval'
  | 'page.notifications.categoryImport'
  | 'page.notifications.categoryExchange'
  | 'page.notifications.categorySystem'
  | 'page.notifications.categoryProduction'
  | 'page.notifications.categoryForecast'
  | 'page.notifications.filterAll'
  | 'page.notifications.filterUnread'
  | 'page.notifications.filterRead'
  | 'page.notifications.filterArchived'
  | 'page.notifications.viewAlerts'
  | 'page.notifications.markRead'
  | 'page.notifications.delete'
  | 'page.notifications.selectAll'
  | 'page.notifications.deselectAll'
  | 'page.notifications.selectedCount'
  | 'page.notifications.markSelectedRead'
  | 'page.notifications.archiveSelected'
  | 'page.notifications.deleteSelected'
  | 'page.notifications.bulkDeleteConfirm'
  | 'page.notifications.groupToday'
  | 'page.notifications.groupYesterday'
  | 'page.notifications.groupThisWeek'
  | 'page.notifications.groupEarlier'
  | 'page.notifications.notificationsCount'
  /* ── Actual Imports page ──────────────────────────────────────────────── */
  | 'page.actualImports.description'
  | 'page.actualImports.importButton'
  | 'page.actualImports.searchPlaceholder'
  | 'page.actualImports.colTypeSource'
  | 'page.actualImports.colPeriodCover'
  | 'page.actualImports.colUploadedAt'
  | 'page.actualImports.emptyTitle'
  | 'page.actualImports.emptyDesc'
  | 'page.actualImports.detailTitle'
  | 'page.actualImports.cardImportTypeSource'
  | 'page.actualImports.cardImportPeriod'
  | 'page.actualImports.cardUploadedDate'
  | 'page.actualImports.cardLinesImported'
  | 'page.actualImports.verifyFinalize'
  | 'page.actualImports.runValidation'
  | 'page.actualImports.postLedgerLines'
  | 'page.actualImports.linesPosted'
  | 'page.actualImports.validationErrorLog'
  | 'page.actualImports.importedLines'
  | 'page.actualImports.noLines'
  | 'page.actualImports.noLinesDesc'
  | 'page.actualImports.lineDate'
  | 'page.actualImports.lineAccount'
  | 'page.actualImports.lineSite'
  | 'page.actualImports.lineCC'
  | 'page.actualImports.lineDimension'
  | 'page.actualImports.lineRefNo'
  | 'page.actualImports.lineQty'
  | 'page.actualImports.linePrice'
  | 'page.actualImports.lineAmount'
  | 'page.actualImports.codePrefix'
  | 'page.actualImports.wizardTitle'
  | 'page.actualImports.wizardDesc'
  | 'page.actualImports.step1Label'
  | 'page.actualImports.step2Label'
  | 'page.actualImports.step3Label'
  | 'page.actualImports.sourceSystem'
  | 'page.actualImports.importType'
  | 'page.actualImports.periodFrom'
  | 'page.actualImports.periodTo'
  | 'page.actualImports.mappingTemplate'
  | 'page.actualImports.selectTemplate'
  | 'page.actualImports.nextPasteData'
  | 'page.actualImports.orUploadCsv'
  | 'page.actualImports.pastedGridCells'
  | 'page.actualImports.csvPlaceholder'
  | 'page.actualImports.backSetup'
  | 'page.actualImports.nextPreview'
  | 'page.actualImports.previewRow'
  | 'page.actualImports.previewAccountId'
  | 'page.actualImports.previewAmount'
  | 'page.actualImports.previewDate'
  | 'page.actualImports.previewStatus'
  | 'page.actualImports.analyzingSchema'
  | 'page.actualImports.resolved'
  | 'page.actualImports.noPreviewResolved'
  | 'page.actualImports.uploadValidate'
  | 'page.actualImports.backPasteData'
  | 'page.actualImports.previewResolution'
  | 'page.actualImports.deleteConfirm'
  | 'page.actualImports.backToList'
  | 'page.actualImports.retrieving'
  | 'page.actualImports.fetchFailed'
  | 'page.actualImports.validateFailed'
  | 'page.actualImports.validateSuccess'
  | 'page.actualImports.postSuccess'
  | 'page.actualImports.deleteSuccess'
  | 'page.actualImports.importCreated'
  | 'page.actualImports.fileLoaded'
  | 'page.actualImports.noCompanyDesc'
  | 'page.actualImports.pasteValidationError'
  | 'page.actualImports.noMappingDesc'
  | 'page.actualImports.mappingFieldsHint'
  | 'page.actualImports.createDefaultMapping'
  | 'page.actualImports.mappingCreated'
  | 'page.actualImports.mappingCreateFailed'
  /* ── Audit Logs page ──────────────────────────────────────────────────── */
  | 'page.auditLogs.description'
  | 'page.auditLogs.searchFilter'
  | 'page.auditLogs.searchPlaceholder'
  | 'page.auditLogs.entityType'
  | 'page.auditLogs.action'
  | 'page.auditLogs.allEntities'
  | 'page.auditLogs.allActions'
  | 'page.auditLogs.recordsTracked'
  | 'page.auditLogs.refreshLogs'
  | 'page.auditLogs.emptyTitle'
  | 'page.auditLogs.emptyDesc'
  | 'page.auditLogs.colTimestamp'
  | 'page.auditLogs.colOperator'
  | 'page.auditLogs.colAction'
  | 'page.auditLogs.colEntityType'
  | 'page.auditLogs.colEntityId'
  | 'page.auditLogs.colIpAddress'
  | 'page.auditLogs.viewDiff'
  | 'page.auditLogs.modalTitle'
  | 'page.auditLogs.logRecordId'
  | 'page.auditLogs.operator'
  | 'page.auditLogs.ipAddress'
  | 'page.auditLogs.timestamp'
  | 'page.auditLogs.userLabel'
  | 'page.auditLogs.system'
  | 'page.auditLogs.oldValues'
  | 'page.auditLogs.newValues'
  | 'page.auditLogs.noOldValues'
  | 'page.auditLogs.noNewValues'
  | 'page.auditLogs.closeDetail'
  | 'page.auditLogs.noCompanyDesc'
  | 'page.auditLogs.fetchFailed'
  | 'page.auditLogs.fetching'
  | 'page.auditLogs.noCompanyTitle'
  /* ── Import Modal component ────────────────────────────────────────────── */
  | 'component.importModal.title'
  | 'component.importModal.howItWorks'
  | 'component.importModal.instruction1'
  | 'component.importModal.instruction2'
  | 'component.importModal.instruction3'
  | 'component.importModal.instruction4'
  | 'component.importModal.instruction5'
  | 'component.importModal.downloadTemplate'
  | 'component.importModal.uploadFile'
  | 'component.importModal.dragDrop'
  | 'component.importModal.validatePreview'
  | 'component.importModal.validCount'
  | 'component.importModal.errorCount'
  | 'component.importModal.clearReUpload'
  | 'component.importModal.status'
  | 'component.importModal.importRows'
  | 'component.importModal.previewFailed'
  | 'component.importModal.importFailed'
  | 'component.importModal.downloadFailed'
  | 'component.importModal.noValidRows'
  | 'component.importModal.importSuccess'
  | 'component.importModal.close'
  | 'component.importModal.fileName'
  | 'component.importModal.noCommit'
  | 'component.importModal.rowFail'
  | 'component.importModal.progressValidating'
  | 'component.importModal.progressUploading'
  | 'component.importModal.progressComplete'
  | 'component.importModal.rowSummary'
  | 'component.importModal.downloadErrors'
  | 'component.importModal.downloadSkipped'
  | 'component.importModal.workbookType'
  | 'component.importModal.salesAnalysis'
  | 'component.importModal.planningCosting'
  | 'component.importModal.sheetsFound'
  | 'component.importModal.autoCreatePlan'
  | 'component.importModal.autoCreateUnits'
  | 'component.importModal.autoCreateSites'
  | 'component.importModal.autoCreateCategories'
  | 'component.importModal.autoCreateProducts'
  | 'component.importModal.autoCreateMaterials'
  | 'component.importModal.autoCreateCostCenters'
  | 'component.importModal.autoCreateAccounts'
  | 'component.importModal.sheetResult'
  | 'component.importModal.sheetImported'
  | 'component.importModal.sheetSkipped'
  | 'component.importModal.importingSheet'
  | 'component.importModal.importSheetProgress'
  | 'component.importModal.cancelImport'
  | 'component.importModal.importComplete'
  | 'component.importModal.statSuccess'
  | 'component.importModal.statFailed'
  | 'component.importModal.statSkipped'
  | 'component.importModal.statTime'
  | 'component.importModal.importPartial'
  | 'component.importModal.statCommitFailed'
  | 'component.importModal.statUnprocessed'
  | 'component.importModal.statCompletedBatches'
  | 'component.importModal.retryRemaining'
  | 'component.importModal.statValidationFailed'
  /* ── Auth page ──────────────────────────────────────────────────────── */
  | 'auth.signInTitle'
  | 'auth.signInSubtitle'
  | 'auth.noAccount'
  | 'auth.forgotPassword'
  | 'auth.invalidCredentials'
  /* ── Companies page ──────────────────────────────────────────────────── */
  | 'page.companies.description'
  | 'page.companies.addCompany'
  | 'page.companies.selectCompanyCallout'
  | 'page.companies.selectCompanyCalloutDesc'
  | 'page.companies.emptyTitle'
  | 'page.companies.emptyDescription'
  | 'page.companies.loading'
  | 'page.companies.fiscalYearStart'
  | 'page.companies.editTitle'
  | 'page.companies.createTitle'
  | 'page.companies.companyName'
  | 'page.companies.fiscalYearMonth'
  | 'page.companies.createCompany'
  | 'page.companies.saveChanges'
  | 'page.companies.deleteConfirmMsg'
  | 'page.companies.deletedSuccess'
  | 'page.companies.deleteFailed'
  | 'page.companies.unexpectedDeleteError'
  | 'page.companies.wizardTitle'
  | 'page.companies.wizardDesc'
  | 'page.companies.step1Label'
  | 'page.companies.step2Label'
  | 'page.companies.step3Label'
  | 'page.companies.step4Label'
  | 'page.companies.step5Label'
  | 'page.companies.step6Label'
  | 'page.companies.industryType'
  | 'page.companies.taxNumber'
  | 'page.companies.defaultUnits'
  | 'page.companies.defaultAccounts'
  | 'page.companies.defaultChartOfAccounts'
  | 'page.companies.createDefaultUnits'
  | 'page.companies.createDefaultAccounts'
  | 'page.companies.accountCategories'
  | 'page.companies.preview'
  | 'page.companies.review'
  /* ── Exchange rates page ─────────────────────────────────────────────── */
  | 'page.exchangeRates.description'
  | 'page.exchangeRates.fromCurrency'
  | 'page.exchangeRates.toCurrency'
  | 'page.exchangeRates.exchangeRate'
  | 'page.exchangeRates.effectiveDate'
  | 'page.exchangeRates.source'
  | 'page.exchangeRates.addRate'
  | 'page.exchangeRates.syncUsd'
  | 'page.exchangeRates.syncSuccess'
  | 'page.exchangeRates.syncSuccessScenario'
  | 'page.exchangeRates.syncFailed'
  | 'page.exchangeRates.emptyTitle'
  | 'page.exchangeRates.emptyDesc'
  | 'page.exchangeRates.saveChanges'
  /* ── Raw material prices page ────────────────────────────────────────── */
  | 'page.rawMaterialPrices.description'
  | 'page.rawMaterialPrices.materialName'
  | 'page.rawMaterialPrices.price'
  | 'page.rawMaterialPrices.priceDate'
  | 'page.rawMaterialPrices.source'
  | 'page.rawMaterialPrices.material'
  | 'page.rawMaterialPrices.selectMaterial'
  | 'page.rawMaterialPrices.addPrice'
  | 'page.rawMaterialPrices.emptyTitle'
  | 'page.rawMaterialPrices.emptyDesc'
  | 'page.rawMaterialPrices.saveChanges'
  /* ── Sites page ──────────────────────────────────────────────────────── */
  | 'page.sites.description'
  | 'page.sites.siteName'
  | 'page.sites.type'
  | 'page.sites.status'
  | 'page.sites.region'
  | 'page.sites.address'
  | 'page.sites.create'
  | 'page.sites.emptyTitle'
  | 'page.sites.emptyDesc'
  | 'page.sites.saveChanges'
  /* ── Units page ──────────────────────────────────────────────────────── */
  | 'page.units.description'
  | 'page.units.unitName'
  | 'page.units.symbol'
  | 'page.units.create'
  | 'page.units.emptyTitle'
  | 'page.units.emptyDesc'
  | 'page.units.saveChanges'
  /* ── Accounts page ───────────────────────────────────────────────────── */
  | 'page.accounts.description'
  | 'page.accounts.accountCode'
  | 'page.accounts.accountName'
  | 'page.accounts.accountType'
  | 'page.accounts.parentId'
  | 'page.accounts.create'
  | 'page.accounts.emptyTitle'
  | 'page.accounts.emptyDesc'
  | 'page.accounts.saveChanges'
  /* ── Cost centers page ───────────────────────────────────────────────── */
  | 'page.costCenters.description'
  | 'page.costCenters.siteId'
  | 'page.costCenters.siteIdOptional'
  | 'page.costCenters.parentId'
  | 'page.costCenters.create'
  | 'page.costCenters.emptyTitle'
  | 'page.costCenters.emptyDesc'
  | 'page.costCenters.saveChanges'
  /* ── Product categories page ─────────────────────────────────────────── */
  | 'page.productCategories.description'
  | 'page.productCategories.categoryName'
  | 'page.productCategories.parentId'
  | 'page.productCategories.create'
  | 'page.productCategories.emptyTitle'
  | 'page.productCategories.emptyDesc'
  | 'page.productCategories.saveChanges'
  /* ── Suppliers page ──────────────────────────────────────────────────── */
  | 'page.suppliers.description'
  | 'page.suppliers.supplierCode'
  | 'page.suppliers.supplierName'
  | 'page.suppliers.contactEmail'
  | 'page.suppliers.contactPhone'
  | 'page.suppliers.create'
  | 'page.suppliers.emptyTitle'
  | 'page.suppliers.emptyDesc'
  | 'page.suppliers.saveChanges'
  /* ── Page: Production Planning ───────────────────────────────────────── */
  | 'page.productionPlanning.addProduct'
  | 'page.productionPlanning.allProductionCosts'
  | 'page.productionPlanning.capacityThreshold'
  | 'page.productionPlanning.capacityUtilization'
  | 'page.productionPlanning.description'
  | 'page.productionPlanning.explosionResults'
  | 'page.productionPlanning.fiscalYear'
  | 'page.productionPlanning.grandTotal'
  | 'page.productionPlanning.laborCost'
  | 'page.productionPlanning.lockedDescription'
  | 'page.productionPlanning.lockedTitle'
  | 'page.productionPlanning.material'
  | 'page.productionPlanning.materialCost'
  | 'page.productionPlanning.materialWastage'
  | 'page.productionPlanning.materialsTab'
  | 'page.productionPlanning.noMaterialsFound'
  | 'page.productionPlanning.noProductsMatch'
  | 'page.productionPlanning.overheadCost'
  | 'page.productionPlanning.product'
  | 'page.productionPlanning.productsTab'
  | 'page.productionPlanning.qty'
  | 'page.productionPlanning.quantity'
  | 'page.productionPlanning.removeLine'
  | 'page.productionPlanning.requiredQty'
  | 'page.productionPlanning.runBomExplosion'
  | 'page.productionPlanning.salesPlanLines'
  | 'page.productionPlanning.saveAsPlan'
  | 'page.productionPlanning.savePlanModalTitle'
  | 'page.productionPlanning.selectProduct'
  | 'page.productionPlanning.selectSite'
  | 'page.productionPlanning.sku'
  | 'page.productionPlanning.targetFactorySite'
  | 'page.productionPlanning.targetMonth'
  | 'page.productionPlanning.totalCost'
  | 'page.productionPlanning.totalQty'
  | 'page.productionPlanning.totalWastage'
  | 'page.productionPlanning.totals'
  | 'page.productionPlanning.unitPrice'
  | 'page.productionPlanning.unitsPlanned'
  | 'page.productionPlanning.version'
  | 'page.productionPlanning.wastageCost'
  | 'page.productionPlanning.wastageQty'
  /* ── Page: Headcount Plans ──────────────────────────────────────────── */
  | 'page.headcount.addNewPosition'
  | 'page.headcount.addPosition'
  | 'page.headcount.allSites'
  | 'page.headcount.basic'
  | 'page.headcount.costByDepartment'
  | 'page.headcount.costCenterOptional'
  | 'page.headcount.count'
  | 'page.headcount.deleteConfirmMsg'
  | 'page.headcount.department'
  | 'page.headcount.departmentsConfigured'
  | 'page.headcount.description'
  | 'page.headcount.editPosition'
  | 'page.headcount.employmentType'
  | 'page.headcount.headcount'
  | 'page.headcount.jobTitle'
  | 'page.headcount.month'
  | 'page.headcount.monthlyAllowances'
  | 'page.headcount.monthlyBasicSalary'
  | 'page.headcount.monthlyDistribution'
  | 'page.headcount.noCycleSelected'
  | 'page.headcount.noCycleSelectedDesc'
  | 'page.headcount.none'
  | 'page.headcount.planningMonth'
  | 'page.headcount.positionAdded'
  | 'page.headcount.positionDeleted'
  | 'page.headcount.positionUpdated'
  | 'page.headcount.selectBudgetCycle'
  | 'page.headcount.siteOptional'
  | 'page.headcount.socialInsurance'
  | 'page.headcount.title'
  | 'page.headcount.totalCost'
  | 'page.headcount.totalPositions'
  | 'page.headcount.totalWorkforceCost'
  | 'page.headcount.type'
  | 'page.headcount.workforceBudgetTable'
  /* ── Page: Inventory ────────────────────────────────────────────────── */
  | 'page.inventory.365plusDays'
  | 'page.inventory.avgDailyOutflow'
  | 'page.inventory.avgStockCoverage'
  | 'page.inventory.coverageAnalysis'
  | 'page.inventory.coverageDays'
  | 'page.inventory.critical'
  | 'page.inventory.date'
  | 'page.inventory.description'
  | 'page.inventory.finishedGoodProduct'
  | 'page.inventory.itemName'
  | 'page.inventory.itemType'
  | 'page.inventory.lowStockAlerts'
  | 'page.inventory.material'
  | 'page.inventory.nDays'
  | 'page.inventory.nItems'
  | 'page.inventory.noCoverageData'
  | 'page.inventory.noCoverageDataDesc'
  | 'page.inventory.noSlowMoving'
  | 'page.inventory.noSlowMovingDesc'
  | 'page.inventory.noSnapshots'
  | 'page.inventory.noSnapshotsDesc'
  | 'page.inventory.product'
  | 'page.inventory.qtyOnHand'
  | 'page.inventory.qtyRecorded'
  | 'page.inventory.rawMaterialIngredient'
  | 'page.inventory.record'
  | 'page.inventory.recordSnapshot'
  | 'page.inventory.riskLevel'
  | 'page.inventory.siteCol'
  | 'page.inventory.siteWarehouse'
  | 'page.inventory.skuCode'
  | 'page.inventory.slowMovingWarning'
  | 'page.inventory.snapshotDate'
  | 'page.inventory.snapshotFailed'
  | 'page.inventory.snapshotRecorded'
  | 'page.inventory.snapshotsLog'
  | 'page.inventory.totalItemsInStock'
  | 'page.inventory.totalValuation'
  | 'page.inventory.type'
  | 'page.inventory.valuation'
  | 'page.inventory.value'
  | 'page.inventory.warehouseSite'
  | 'page.inventory.warning'
  /* ── Page: Promotions ───────────────────────────────────────────────── */
  | 'page.promotions.active'
  | 'page.promotions.actualCost'
  | 'page.promotions.allProducts'
  | 'page.promotions.budget'
  | 'page.promotions.deleteConfirmMsg'
  | 'page.promotions.description'
  | 'page.promotions.discount'
  | 'page.promotions.discountAmount'
  | 'page.promotions.discountPct'
  | 'page.promotions.editPromotion'
  | 'page.promotions.endDate'
  | 'page.promotions.inactive'
  | 'page.promotions.incrementalRevenue'
  | 'page.promotions.name'
  | 'page.promotions.newPromotion'
  | 'page.promotions.noPromotions'
  | 'page.promotions.noPromotionsDesc'
  | 'page.promotions.period'
  | 'page.promotions.product'
  | 'page.promotions.promotionCreated'
  | 'page.promotions.promotionDeleteFailed'
  | 'page.promotions.promotionDeleted'
  | 'page.promotions.promotionUpdated'
  | 'page.promotions.revenueImpact'
  | 'page.promotions.roi'
  | 'page.promotions.search'
  | 'page.promotions.startDate'
  | 'page.promotions.status'

  /* ── Page: BOM Recipes ───────────────────────────────────────────────── */
  | 'page.bomRecipes.description'
  | 'page.bomRecipes.emptyDescription'
  | 'page.bomRecipes.emptyTitle'
  | 'page.bomRecipes.lockedDescription'
  | 'page.bomRecipes.lockedTitle'

  /* ── Page: Customers ──────────────────────────────────────────────────── */
  | 'page.customers.description'
  | 'page.customers.emptyDescription'
  | 'page.customers.emptyTitle'

  /* ── Page: Integrations ───────────────────────────────────────────────── */
  | 'page.integrations.title'
  | 'page.integrations.description'
  | 'page.integrations.connectionsHeader'
  | 'page.integrations.mappingsHeader'
  | 'page.integrations.connectionsDescription'
  | 'page.integrations.mappingsDescription'
  | 'page.integrations.addConnection'
  | 'page.integrations.addMapping'
  | 'page.integrations.selectConnection'
  | 'page.integrations.selectMapping'
  | 'page.integrations.mappingName'
  | 'page.integrations.sourceSystem'
  | 'page.integrations.dataType'
  | 'page.integrations.isDefault'
  | 'page.integrations.status'
  | 'page.integrations.connectionAdapter'
  | 'page.integrations.testConnection'
  | 'page.integrations.connectionSuccessful'
  | 'page.integrations.connectionFailed'
  | 'page.integrations.importMappingTemplate'
  | 'page.integrations.manualDataSync'
  | 'page.integrations.triggerManualSync'
  | 'page.integrations.triggerSynchronization'
  | 'page.integrations.syncDescription'
  | 'page.integrations.syncPeriodFrom'
  | 'page.integrations.syncPeriodTo'
  | 'page.integrations.recordsSynced'
  | 'page.integrations.syncCompleted'
  | 'page.integrations.syncFailed'
  | 'page.integrations.lockedTitle'
  | 'page.integrations.lockedDescription'
  | 'page.integrations.noConnectionsTitle'
  | 'page.integrations.noConnectionsDescription'
  | 'page.integrations.noMappingsTitle'
  | 'page.integrations.noMappingsDescription'
  | 'page.integrations.loadingConnections'
  | 'page.integrations.loadingMappings'

  /* ── Page: KPI Targets ───────────────────────────────────────────────── */
  | 'page.kpiTargets.description'
  | 'page.kpiTargets.emptyDescription'
  | 'page.kpiTargets.emptyTitle'

  /* ── Page: Materials ──────────────────────────────────────────────────── */
  | 'page.materials.description'
  | 'page.materials.emptyDescription'
  | 'page.materials.emptyTitle'

  /* ── Page: Notification Rules ─────────────────────────────────────────── */
  | 'page.notificationRules.ruleName'
  | 'page.notificationRules.triggerType'
  | 'page.notificationRules.threshold'
  | 'page.notificationRules.targetAccount'
  | 'page.notificationRules.channel'
  | 'page.notificationRules.site'
  | 'page.notificationRules.status'
  | 'page.notificationRules.triggerEvent'
  | 'page.notificationRules.thresholdPct'
  | 'page.notificationRules.thresholdAmount'
  | 'page.notificationRules.thresholdValue'
  | 'page.notificationRules.accountScope'
  | 'page.notificationRules.siteScope'
  | 'page.notificationRules.targetGlAccount'
  | 'page.notificationRules.targetSite'
  | 'page.notificationRules.notifyRoles'
  | 'page.notificationRules.notificationChannels'
  | 'page.notificationRules.ruleActive'
  | 'page.notificationRules.createRule'
  | 'page.notificationRules.createTitle'
  | 'page.notificationRules.editTitle'
  | 'page.notificationRules.ruleNamePlaceholder'
  | 'page.notificationRules.thresholdPlaceholder'
  | 'page.notificationRules.notifyRolesPlaceholder'
  | 'page.notificationRules.channelsPlaceholder'
  | 'page.notificationRules.triggerVariancePct'
  | 'page.notificationRules.triggerVarianceAmount'
  | 'page.notificationRules.triggerKpiBreach'
  | 'page.notificationRules.triggerBudgetApproval'
  | 'page.notificationRules.triggerForecastApproval'
  | 'page.notificationRules.triggerImportFailed'
  | 'page.notificationRules.description'
  | 'page.notificationRules.emptyDescription'
  | 'page.notificationRules.emptyTitle'

  /* ── Page: Product Categories ─────────────────────────────────────────── */
  | 'page.productCategories.emptyDescription'

  /* ── Page: Products ───────────────────────────────────────────────────── */
  | 'page.products.description'
  | 'page.products.emptyDescription'
  | 'page.products.emptyTitle'

  /* ── Page: Suppliers ──────────────────────────────────────────────────── */
  | 'page.suppliers.emptyDescription'

  /* ── Page: Users ──────────────────────────────────────────────────────── */
  | 'page.users.description'
  | 'page.users.emptyDescription'
  | 'page.users.emptyTitle'

  /* ── Page: Variance ───────────────────────────────────────────────────── */
  | 'page.variance.description'
  | 'page.variance.budgetVsActual'
  | 'page.variance.budgetVsForecast'
  | 'page.variance.actualVsForecast'
  | 'page.variance.threeWay'
  | 'page.variance.filterAnalysis'
  | 'page.variance.fiscalYear'
  | 'page.variance.periodMonth'
  | 'page.variance.account'
  | 'page.variance.site'
  | 'page.variance.product'
  | 'page.variance.customer'
  | 'page.variance.allMonths'
  | 'page.variance.allAccounts'
  | 'page.variance.allSites'
  | 'page.variance.allProducts'
  | 'page.variance.allCustomers'
  | 'page.variance.search'
  | 'page.variance.refresh'
  | 'page.variance.period'
  | 'page.variance.productCustomer'
  | 'page.variance.budget'
  | 'page.variance.actual'
  | 'page.variance.forecast'
  | 'page.variance.actVsBud'
  | 'page.variance.forVsBud'
  | 'page.variance.forVsAct'
  | 'page.variance.noData'
  | 'page.variance.noDataDesc'
  | 'page.variance.varianceActBud'
  | 'page.variance.varianceForBud'
  | 'page.variance.varianceForAct'

  | 'common.role'
  | 'common.selectRole'
  | 'page.bomRecipes.addLine'
  | 'page.bomRecipes.bomLinesSection'
  | 'page.bomRecipes.createRecipe'
  | 'page.bomRecipes.itemsUnit'
  | 'page.bomRecipes.laborCost'
  | 'page.bomRecipes.linePrefix'
  | 'page.bomRecipes.linesHeader'
  | 'page.bomRecipes.loadMetaError'
  | 'page.bomRecipes.material'
  | 'page.bomRecipes.noLinesError'
  | 'page.bomRecipes.noLinesText'
  | 'page.bomRecipes.noMaterialError'
  | 'page.bomRecipes.noProductError'
  | 'page.bomRecipes.outputQty'
  | 'page.bomRecipes.overheadCost'
  | 'page.bomRecipes.product'
  | 'page.bomRecipes.qtyError'
  | 'page.bomRecipes.qtyPerOutput'
  | 'page.bomRecipes.removeLine'
  | 'page.bomRecipes.selectMaterial'
  | 'page.bomRecipes.selectProduct'
  | 'page.bomRecipes.unitCost'
  | 'page.bomRecipes.version'
  | 'page.bomRecipes.wastagePct'
  | 'page.customers.contactEmail'
  | 'page.customers.contactPhone'
  | 'page.customers.createCustomer'
  | 'page.customers.customerCode'
  | 'page.customers.customerName'
  | 'page.kpiTargets.kpiName'
  | 'page.materials.createMaterial'
  | 'page.materials.materialCode'
  | 'page.materials.materialName'
  | 'page.materials.purchasePrice'
  | 'page.materials.safetyStock'
  | 'page.materials.supplierId'
  | 'page.materials.unitId'
  | 'page.productCategories.createCategory'
  | 'page.productCategories.parentIdOptional'
  | 'page.productCategories.parentIdPlaceholder'
  | 'page.products.categoryId'
  | 'page.products.createProduct'
  | 'page.products.productName'
  | 'page.products.salePrice'
  | 'page.products.sku'
  | 'page.products.standardCost'
  | 'page.products.unitId'
  | 'page.suppliers.createSupplier'
  | 'page.users.createUser'
  | 'page.users.lastLogin'
  | 'page.users.namePlaceholder'
  | 'page.users.passwordPlaceholder'
  | 'page.kpiTargets.annual'
  | 'page.kpiTargets.category'
  | 'page.kpiTargets.createTarget'
  | 'page.kpiTargets.fiscalYear'
  | 'page.kpiTargets.monthOptional'
  | 'page.kpiTargets.siteScope'
  | 'page.kpiTargets.targetValue'
  | 'page.kpiTargets.unit'
  | 'kpiCategory.financial'
  | 'kpiCategory.hr'
  | 'kpiCategory.operational'
  | 'kpiCategory.production'
  | 'kpiCategory.sales'
  | 'common.pending'
  | 'common.approved'
  | 'common.rejected'
  | 'common.draft'
  | 'common.submitted'
  | 'common.completed'
  | 'common.cancelled'
  | 'common.submit'
  | 'common.login'
  | 'common.logout'
  | 'common.approve'
  | 'common.reject'
  | 'common.permission'
  | 'page.notificationRules.changeable'
  /* ── Error messages ──────────────────────────────────────────────────── */
  | 'error.dashboardLoadFailed'
  | 'error.networkError'
  | 'error.sessionExpired'
  | 'error.requestFailed'
  | 'error.operationFailed'
  | 'error.unexpectedError'
  | 'error.loadFailed'
  | 'error.saveFailed'
  | 'error.notFound'
  | 'error.serverError'
  | 'error.markReadFailed'
  | 'error.deleteFailed'
  | 'error.fetchFailed'
  | 'error.notificationsFetchFailed'
  | 'error.rulesFetchFailed'
  | 'error.ruleSaveFailed'
  | 'error.ruleDeleteFailed'
  /* ── Notification translations ───────────────────────────────────────── */
  | 'notification.budgetThresholdExceeded'
  | 'notification.spendingAlert'
  | 'notification.approvalRequired'
  | 'notification.newReportAvailable'
  | 'notification.budgetThresholdBody'
  | 'notification.spendingBody'
  | 'notification.approvalBody'
  | 'notification.newReportBody'
  | 'notification.usdRateIncrease'
  | 'notification.scenarioTriggered'
  /* ── Auth keys ──────────────────────────────────────────────────────── */
  | 'auth.apiNotFound'
  | 'auth.connectionFailed'
  | 'auth.protectedBy'
  /* ── Production Planning keys ───────────────────────────────────────── */
  | 'page.productionPlanning.savedSuccess'
  | 'page.productionPlanning.saveFailed'
  | 'page.productionPlanning.loadProductsFailed'
  | 'page.productionPlanning.quantityGreaterThanZero'
  | 'page.productionPlanning.bomExplosionComplete'
  | 'page.productionPlanning.bomExplosionFailed'
  /* ── Integrations keys ──────────────────────────────────────────────── */
  | 'page.integrations.fetchConnectionsFailed'
  | 'page.integrations.fetchMappingsFailed'
  | 'page.integrations.oauthSuccess'
  | 'page.integrations.testSucceeded'
  | 'page.integrations.testFailed'
  | 'page.integrations.testRequestFailed'
  | 'page.integrations.connectionDeleted'
  | 'page.integrations.deleteConnectionFailed'
  | 'page.integrations.mappingDeleted'
  | 'page.integrations.deleteMappingFailed'
  | 'page.integrations.syncComplete'
  | 'page.integrations.syncFailedManual'
  | 'page.integrations.mappingNotFound'
  | 'page.integrations.previewSuccess'
  | 'page.integrations.previewFailed'
  | 'page.integrations.connectionUpdated'
  | 'page.integrations.connectionCreated'
  | 'page.integrations.saveConnectionFailed'
  | 'page.integrations.mappingUpdated'
  | 'page.integrations.mappingCreated'
  | 'page.integrations.saveMappingFailed'
  | 'page.integrations.fieldRequired'
  /* ── Forecasts keys ─────────────────────────────────────────────────── */
  | 'page.forecasts.fetchFailed'
  | 'page.forecasts.detailsFailed'
  | 'page.forecasts.statusUpdateFailed'
  | 'page.forecasts.generateLinesFailed'
  | 'page.forecasts.deleteFailed'
  | 'page.forecasts.updatedSuccess'
  | 'page.forecasts.createdSuccess'
  | 'page.forecasts.saveFailed'
  /* ── Budgets keys ───────────────────────────────────────────────────── */
  | 'page.budgets.fetchFailed'
  | 'page.budgets.detailsFailed'
  | 'page.budgets.statusUpdateFailed'
  | 'page.budgets.deleteFailed'
  | 'page.budgets.saveFailed'
  /* ── Reports keys ───────────────────────────────────────────────────── */
  | 'page.reports.fetchFailed'
  | 'page.reports.exportFailed'
  /* ── Settings keys ──────────────────────────────────────────────────── */
  | 'page.settings.loadCompanyFailed'
  | 'page.settings.saveCompanyFailed'
  /* ── Variance keys ──────────────────────────────────────────────────── */
  | 'page.variance.fetchFailed'
  /* ── Approvals keys ─────────────────────────────────────────────────── */
  | 'page.approvals.loadFailed'
  /* ── Promotions keys ────────────────────────────────────────────────── */
  | 'page.promotions.loadFailed'
  /* ── Scenarios keys ─────────────────────────────────────────────────── */
  | 'page.scenarios.fetchFailed'
  /* ── Headcount Plans keys ───────────────────────────────────────────── */
  | 'page.headcountPlans.fetchFailed'
  /* ── Inventory keys ─────────────────────────────────────────────────── */
  | 'page.inventory.fetchFailed'
  /* ── Backend error code translations ─────────────────────────────────── */
  | 'backend.ORACLE_TABLE_NOT_FOUND'
  | 'backend.ORACLE_INVALID_COLUMN'
  | 'backend.ORACLE_INVALID_CREDENTIALS'
  | 'backend.ORACLE_CONNECTION_FAILED'
  | 'backend.ORACLE_CLIENT_NOT_CONFIGURED'
  | 'backend.ORACLE_UNKNOWN'
  | 'backend.MAPPING_VALIDATION_FAILED'
  | 'backend.MAPPING_NOT_FOUND'
  | 'backend.SYNC_FAILED'
  | 'backend.SYNC_NO_ROWS'
  | 'backend.PREVIEW_FAILED'
  | 'backend.PREVIEW_INVALID_TABLE'
  | 'backend.PREVIEW_INVALID_COLUMN'
  | 'backend.CONNECTION_NOT_FOUND'
  | 'backend.CONNECTION_TEST_FAILED'
  | 'backend.AI_UNAVAILABLE'
  | 'backend.AI_INVALID_RESPONSE'
  | 'backend.AI_GENERATION_FAILED'
  | 'backend.AI_PROVIDER_OVERLOADED'
  | 'backend.AUTH_INVALID_CREDENTIALS'
  | 'backend.AUTH_USER_INACTIVE'
  | 'backend.AUTH_TOKEN_EXPIRED'
  | 'backend.AUTH_TENANT_REQUIRED'
  | 'backend.AUTH_TENANT_INVALID'
  | 'backend.NOT_FOUND'
  | 'backend.VALIDATION_FAILED'
  | 'backend.COMPANY_NOT_FOUND'
  | 'backend.CONCURRENCY_CONFLICT'
  | 'backend.DEFAULT'
  /* ── Enterprise Import ──────────────────────────────────────────────── */
  | 'import.enterprise.title'
  | 'import.enterprise.subtitle'
  | 'import.enterprise.selectModule'
  | 'import.enterprise.chooseFile'
  | 'import.enterprise.dragDrop'
  | 'import.enterprise.orClick'
  | 'import.enterprise.supportedFormats'
  | 'import.enterprise.maxSize'
  | 'import.enterprise.uploadAndValidate'
  | 'import.enterprise.cancel'
  | 'import.enterprise.validating'
  | 'import.enterprise.preview'
  | 'import.enterprise.validRows'
  | 'import.enterprise.errorRows'
  | 'import.enterprise.commit'
  | 'import.enterprise.committing'
  | 'import.enterprise.done'
  | 'import.enterprise.history'
  | 'import.enterprise.noHistory'
  | 'import.enterprise.status'
  | 'import.enterprise.rowsInserted'
  | 'import.enterprise.rowsUpdated'
  | 'import.enterprise.rowsFailed'
  | 'import.enterprise.timestamp'
  | 'import.enterprise.module'
  | 'import.enterprise.fileName'
  | 'import.enterprise.close'
  /* ── Support Center ───────────────────────────────────────────────────── */
  | 'nav.supportCenter'
  | 'nav.helpAndSupport'
  | 'nav.contactUs'
  | 'nav.releases'
  | 'nav.documentation'
  | 'common.openSidebar'
  | 'common.reloadLatestData'
  | 'page.contactUs.title'
  | 'page.contactUs.description'
  | 'page.contactUs.supportInfo'
  | 'page.contactUs.businessHours'
  | 'page.contactUs.businessHoursWeekdays'
  | 'page.contactUs.businessHoursWeekend'
  | 'page.contactUs.faq'
  | 'page.contactUs.faqQuestion1'
  | 'page.contactUs.faqAnswer1'
  | 'page.contactUs.faqQuestion2'
  | 'page.contactUs.faqAnswer2'
  | 'page.contactUs.faqQuestion3'
  | 'page.contactUs.faqAnswer3'
  | 'page.contactUs.faqQuestion4'
  | 'page.contactUs.faqAnswer4'
  | 'page.contactUs.faqQuestion5'
  | 'page.contactUs.faqAnswer5'
  | 'page.contactUs.faqQuestion6'
  | 'page.contactUs.faqAnswer6'
  | 'page.contactUs.faqQuestion7'
  | 'page.contactUs.faqAnswer7'
  | 'page.contactUs.responseTime'
  | 'page.contactUs.localDesktopNotice'
  | 'page.contactUs.technicalSupport'
  | 'page.contactUs.salesInquiry'
  | 'page.contactUs.generalInquiry'
  | 'page.contactUs.contactInformation'
  | 'page.contactUs.website'
  | 'page.contactUs.email'
  | 'page.contactUs.whatsapp'
  | 'page.contactUs.visitWebsite'
  | 'page.contactUs.sendEmail'
  | 'page.contactUs.chatOnWhatsApp'
  | 'page.contactUs.copyToClipboard'
  | 'page.contactUs.copied'
  | 'page.contactUs.openINGmail'
  | 'page.contactUs.contactForm'
  | 'page.contactUs.fullName'
  | 'page.contactUs.fullNamePlaceholder'
  | 'page.contactUs.emailAddress'
  | 'page.contactUs.emailPlaceholder'
  | 'page.contactUs.subject'
  | 'page.contactUs.subjectPlaceholder'
  | 'page.contactUs.message'
  | 'page.contactUs.messagePlaceholder'
  | 'page.contactUs.sendMessage'
  | 'page.contactUs.sending'
  | 'page.contactUs.messageSent'
  | 'page.contactUs.inquiryType'
  | 'page.contactUs.priority'
  | 'page.contactUs.messageFailed'
  | 'page.contactUs.inquiryExcelUpload'
  | 'page.contactUs.inquiryTemplateDownload'
  | 'page.contactUs.inquiryDashboardIncorrect'
  | 'page.contactUs.inquiryDarkMode'
  | 'page.contactUs.inquiryLogin'
  | 'page.contactUs.inquiryImportOrder'
  | 'page.contactUs.inquiryMissingMaster'
  | 'page.contactUs.inquiryScenario'
  | 'page.contactUs.inquiryExchangeRate'
  | 'page.contactUs.inquiryGeneral'
  | 'page.contactUs.priorityLow'
  | 'page.contactUs.priorityNormal'
  | 'page.contactUs.priorityHigh'
  | 'page.contactUs.priorityUrgent'
  | 'page.contactUs.faqAnswer7'
  | 'page.aiSettings.title'
  | 'page.aiSettings.description'
  | 'page.aiSettings.provider'
  | 'page.aiSettings.apiKey'
  | 'page.aiSettings.apiKeyPlaceholder'
  | 'page.aiSettings.model'
  | 'page.aiSettings.testConnection'
  | 'page.aiSettings.save'
  | 'page.aiSettings.enabled'
  | 'page.aiSettings.disabled'
  | 'page.aiSettings.noKeyConfigured'
  | 'page.aiSettings.saveSuccess'
  | 'page.aiSettings.saveFailed'
  /* ── Import Error Response ──────────────────────────────────────────── */
  | 'import.error.title'
  | 'import.error.missingData'
  | 'import.error.requiredSteps'
  | 'import.error.actions.downloadTemplate'
  | 'import.error.actions.downloadMasterData'
  | 'import.error.actions.viewImportOrder'
  | 'import.error.actions.clearReUpload'
  | 'import.error.steps.importAccounts'
  | 'import.error.steps.importSites'
  | 'import.error.steps.importCostCenters'
  | 'import.error.steps.importUnits'
  | 'import.error.steps.importSuppliers'
  | 'import.error.steps.importCustomers'
  | 'import.error.steps.importMaterials'
  | 'import.error.steps.importProducts'
  | 'import.error.steps.uploadAgain'
  | 'import.error.missingAccount'
  | 'import.error.missingSite'
  | 'import.error.missingCostCenter'
  | 'import.error.missingProduct'
  | 'import.error.missingMaterial'
  | 'import.error.missingCustomer'
  | 'import.error.fixAccount'
  | 'import.error.fixSite'
  | 'import.error.fixCostCenter'
  | 'import.error.fixProduct'
  | 'import.error.fixMaterial'
  | 'import.error.fixCustomer'
  | 'import.error.ambiguousMatch'
  | 'import.error.rowDetails'
  | 'import.error.noErrors'
  | 'import.error.invalidRows'
  | 'import.error.validRows'
  | 'import.error.howToFix'
  | 'import.error.requiredImportOrder'
  | 'import.error.downloadEmptyTemplate'
  | 'import.error.downloadMasterData'
  | 'import.error.goToExcelIntegration'
  | 'import.error.importBudgetLines'
  | 'import.error.fileTooLarge'
  | 'import.error.unsupportedFileType'
  | 'import.error.numbersNotSupported'
  | 'import.error.emptyFile'
  | 'import.error.emptyTemplate'
  | 'import.error.summary';

export const translations: Record<Locale, Record<TranslationKey, string>> = {
  en: {
    'app.name': 'idiibi FPA pro',
    'app.tagline': 'Financial Planning & Analysis',

    /* Navigation */
    'nav.dashboard': 'Dashboard',
    'nav.planning': 'Planning',
    'nav.budgets': 'Budgets',
    'nav.forecasts': 'Forecasts',
    'nav.scenarios': 'Scenarios',
    'nav.productionPlanning': 'Production Planning',
    'nav.headcountPlans': 'Headcount Plans',
    'nav.reportsAnalysis': 'Reports & Analysis',
    'nav.reports': 'Reports',
    'nav.varianceAnalysis': 'Variance Analysis',
    'nav.yearComparison': 'Year-over-Year',
    'nav.operations': 'Operations',
    'nav.inventory': 'Inventory',
    'nav.approvals': 'Approvals',
    'nav.promotions': 'Promotions',
    'nav.rawMaterialPrices': 'Raw Mat. Prices',
    'nav.excelImports': 'Excel Imports',
    'nav.excelIntegration': 'Excel Integration',
    'nav.actualImports': 'Actual Imports',
    'nav.connections': 'Connections',
    'nav.importMappings': 'Import Mappings',
    'nav.exchangeRates': 'Exchange Rates',
    'nav.masterData': 'Master Data',
    'nav.companies': 'Companies',
    'nav.sites': 'Sites',
    'nav.units': 'Units',
    'nav.accounts': 'Accounts',
    'nav.costCenters': 'Cost Centers',
    'nav.productCategories': 'Product Categories',
    'nav.suppliers': 'Suppliers',
    'nav.customers': 'Customers',
    'nav.customerSectors': 'Customer Sectors',
    'nav.customerPriceLists': 'Price Lists',
    'nav.customerMonthlyDiscounts': 'Cust. Discounts',
    'nav.sectorMonthlyDiscounts': 'Sector Discounts',
    'nav.products': 'Products',
    'nav.materials': 'Materials',
    'nav.bomRecipes': 'BOM Recipes',
    'nav.systemControl': 'System Control',
    'nav.kpiTargets': 'KPI Targets',
    'nav.notificationRules': 'Notification Rules',
    'nav.auditLogs': 'Audit Logs',
    'nav.settings': 'Settings',
    'nav.users': 'Users',
    'nav.tenants': 'Tenants',
    'nav.roles': 'Roles',
    'nav.overview': 'Overview',
    'nav.modules': 'Modules',
    'nav.notifications': 'Notifications',
    'nav.approve': 'Approve',

    /* Common */
    'common.search': 'Search',
    'common.save': 'Save',
    'common.saveChanges': 'Save Changes',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.create': 'Create',
    'common.update': 'Update',
    'common.close': 'Close',
    'common.confirm': 'Confirm',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.enabled': 'Enabled',
    'common.disabled': 'Disabled',
    'settings.myAccount': 'My Account',
    'settings.myAccountDesc': 'Update your personal information and password',
    'settings.phone': 'Phone',
    'settings.saveProfile': 'Save Profile',
    'settings.changePassword': 'Change Password',
    'settings.currentPassword': 'Current Password',
    'settings.newPassword': 'New Password',
    'settings.confirmPassword': 'Confirm New Password',
    'settings.passwordTooShort': 'New password must be at least 6 characters',
    'settings.passwordMismatch': 'New passwords do not match',
    'settings.passwordChanged': 'Password changed successfully',
    'settings.showPasswords': 'Show passwords',
    'settings.hidePasswords': 'Hide passwords',
    'settings.showTour': 'Show welcome tour again',
    'settings.companyTax': 'Company & Tax Information',
    'settings.companyTaxDesc': 'Legal registration, tax data and business location',
    'settings.legalName': 'Legal Name',
    'settings.taxNumber': 'Tax Registration Number',
    'settings.commercialReg': 'Commercial Registration No.',
    'settings.country': 'Country',
    'settings.governorate': 'Governorate / State',
    'settings.city': 'City',
    'settings.postalCode': 'Postal Code',
    'settings.address': 'Address',
    'settings.einvoice': 'E-Invoicing',
    'settings.einvoiceDesc': 'Electronic invoicing configuration and invoice types (Egyptian ETA & others)',
    'settings.einvoiceEnabled': 'E-Invoicing Status',
    'settings.einvoiceEnv': 'Environment',
    'settings.envSandbox': 'Sandbox (Testing)',
    'settings.envProduction': 'Production',
    'settings.etaConfig': 'Egyptian Tax Authority (ETA) Configuration',
    'settings.activityCode': 'Activity Code',
    'settings.branchCode': 'Branch Code',
    'settings.invoiceTypes': 'Invoice Types',
    'settings.typeCode': 'Code',
    'settings.typeName': 'Type name',
    'settings.addType': 'Add',
    'common.retry': 'Retry',
    'common.noData': 'No data available',
    'common.noResults': 'No results found',
    'common.actions': 'Actions',
    'common.status': 'Status',
    'common.name': 'Name',
    'common.email': 'Email',
    'common.phone': 'Phone',
    'common.type': 'Type',
    'common.active': 'Active',
    'common.inactive': 'Inactive',
    'common.all': 'All',
    'common.filter': 'Filter',
    'common.clear': 'Clear',
    'common.export': 'Export',
    'common.exportFailed': 'Export failed — {error}',
    'common.import': 'Import',
    'common.download': 'Download',
    'common.upload': 'Upload',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.page': 'Page',
    'common.of': 'of',
    'common.showing': 'Showing',
    'common.to': 'to',
    'common.entries': 'entries',
    'common.total': 'Total',
    'common.id': 'ID',
    'common.code': 'Code',
    'common.description': 'Description',
    'common.notes': 'Notes',
    'common.date': 'Date',
    'common.from': 'From',
    'common.selectCompany': 'Select company...',
    'common.noCompany': 'No company selected',
    'common.signOut': 'Sign out',
    'common.signIn': 'Sign in',
    'common.password': 'Password',
    'common.tenantId': 'Tenant ID',
    'common.tenantIdHint': 'Your organisation\'s numeric tenant identifier',
    'common.emailPlaceholder': 'you@company.com',
    'common.passwordPlaceholder': '••••••••',
    'common.language': 'Language',
    'common.theme': 'Theme',
    'common.light': 'Light',
    'common.dark': 'Dark',
    'common.system': 'System',
    'common.currency': 'Currency',
    'common.notifications': 'Notifications',
    'common.unread': 'unread',
    'common.noUnreadAlerts': 'No unread alerts',
    'common.everythingRunning': 'Everything is running smoothly.',
    'common.markAsRead': 'Mark as Read',
    'common.timeAgo.justNow': 'just now',
    'common.timeAgo.minutesAgo': '{n}m ago',
    'common.timeAgo.hoursAgo': '{n}h ago',
    'common.timeAgo.daysAgo': '{n}d ago',
    'common.timeAgo.monthsAgo': '{n}mo ago',
    'common.viewAllAlerts': 'View All Alerts',
    'common.confirmDelete': 'Confirm Delete',
    'common.confirmDeleteMessage': 'Are you sure you want to delete this item? This action cannot be undone.',
    'common.cancelDelete': 'Cancel',
    'common.createdSuccess': 'Created successfully.',
    'common.unknown': 'Unknown',
    'common.updatedSuccess': 'Updated successfully.',
    'common.deletedSuccess': 'Deleted successfully.',
    'common.saving': 'Saving...',
    'common.deleteFailed': 'Delete failed.',
    'common.importSuccess': 'Imported successfully.',
    'common.required': 'This field is required',
    'common.invalidEmail': 'Invalid email address',
    'common.minLength': 'Must be at least {n} characters',
    'common.installApp': 'Install App',
    'common.installAppDescription': 'Install idiibi FPA for the best experience',
    'common.install': 'Install',
    'common.notNow': 'Not now',
    'common.records': 'records',
    'common.importFrom': 'Import from',
    'common.exportTo': 'Export to',
    'common.viewDetails': 'View Details',
    'common.remove': 'Remove',
    'common.add': 'Add',
    'common.duplicate': 'Duplicate',
    'common.archive': 'Archive',
    'common.restore': 'Restore',
    'common.select': 'Select',
    'common.optional': 'Optional',
    'common.allMonths': 'All Months',
    'common.allSites': 'All Sites',
    'common.allProducts': 'All Products',
    'common.allCustomers': 'All Customers',
    'common.allAccounts': 'All Accounts',
    'common.noActiveCompany': 'No active company',
    'common.noActiveCompanyDesc': 'Select a company from the sidebar to continue.',
    'common.selectCompanyFromSidebar': 'Please select a company from the sidebar before viewing this page.',
    'common.fiscalYear': 'Fiscal Year',
    'common.periodType': 'Period Type',
    'common.version': 'Version',
    'common.amount': 'Amount',
    'common.quantity': 'Quantity',
    'common.unitPrice': 'Unit Price',
    'common.month': 'Month',
    'common.year': 'Year',
    'common.recordsFound': '{n} records',
    'common.days': 'Days',
    'common.items': 'Items',
    'common.period': 'Period',
    'common.region': 'Region',
    'common.address': 'Address',
    'common.startDate': 'Start Date',
    'common.endDate': 'End Date',
    'common.budget': 'Budget',
    'common.cost': 'Cost',
    'common.revenue': 'Revenue',
    'common.updateAvailable': 'Update Available',

    /* Status */
    'status.success': 'Success',
    'status.warning': 'Warning',
    'status.danger': 'Danger',
    'status.info': 'Info',
    'status.active': 'Active',
    'status.inactive': 'Inactive',
    'status.pending': 'Pending',
    'status.approved': 'Approved',
    'status.rejected': 'Rejected',
    'status.draft': 'Draft',
    'status.submitted': 'Submitted',
    'status.validated': 'Validated',
    'status.posted': 'Posted',
    'status.locked': 'Locked',
    'fiscalLock.locked': 'Fiscal period is locked.',
    'fiscalLock.notAllowed': 'This action is not allowed for a locked period.',
    'fiscalLock.overrideReasonRequired': 'Admin override reason is required.',
    'fiscalLock.overrideAndContinue': 'Override and continue.',
    'status.failed': 'Failed',
    'status.completed': 'Completed',
    'status.processing': 'Processing',

    /* Account types */
    'accountType.revenue': 'Revenue',
    'accountType.expense': 'Expense',
    'accountType.asset': 'Asset',
    'accountType.liability': 'Liability',
    'accountType.equity': 'Equity',

    /* Entity types */
    'entityType.user': 'User',
    'entityType.company': 'Company',
    'entityType.tenant': 'Tenant',
    'entityType.bomRecipe': 'BOM Recipe',
    'entityType.budgetCycle': 'Budget Cycle',
    'entityType.forecastCycle': 'Forecast Cycle',
    'entityType.scenario': 'Scenario',
    'entityType.actualImport': 'Actual Import',
    'entityType.account': 'Account',
    'entityType.site': 'Site',

    /* Actions */
    'action.login': 'Login',
    'action.update': 'Update',
    'action.delete': 'Delete',
    'action.create': 'Create',
    'action.statusChange': 'Status Change',

    /* Site types */
    'siteType.factory': 'Factory',
    'siteType.branch': 'Branch',
    'siteType.warehouse': 'Warehouse',
    'siteType.office': 'Office',
    'siteType.other': 'Other',

    /* Source values */
    'source.manual': 'Manual',
    'source.api': 'API',
    'source.import': 'Imported',

    /* Employment types */
    'employmentType.fullTime': 'Full Time',
    'employmentType.partTime': 'Part Time',
    'employmentType.contract': 'Contract',
    'employmentType.seasonal': 'Seasonal',

    /* Unit names */
    'unit.kilogram': 'Kilogram',
    'unit.liter': 'Liter',
    'unit.metricTon': 'Metric Ton',
    'unit.piece': 'Piece',

    /* Known names */
    'company.nileFreshRetailChain': 'Nile Fresh Retail Chain',
    'company.iDiibiManufacturingCo': 'iDiibi Manufacturing Co.',
    'company.foodCompany': 'Food Company',
    'costCenter.administration': 'Administration',
    'costCenter.productionDept': 'Production Dept',
    'costCenter.salesAndMarketing': 'Sales & Marketing',

    /* Forecast methods */
    'forecastMethod.manual': 'Manual',
    'forecastMethod.rolling': 'Rolling (Budget Carry)',
    'forecastMethod.driverBased': 'Driver Based (Growth)',
    'forecastMethod.aiAssisted': 'AI Statistical Engine',
    'forecastMethod.seasonalAdjusted': 'Seasonal Adjusted (Egypt Market)',
    'forecastMethod.hybrid': 'Hybrid Ensemble (Most Accurate)',

    /* Scenario subtypes */
    'scenarioSubtype.increaseMaterialPrices': 'Increase Material Prices',
    'scenarioSubtype.currencyRateChange': 'Currency Rate Change',
    'scenarioSubtype.demandDecrease': 'Demand Decrease',
    'scenarioSubtype.branchExpansion': 'Branch Expansion',

    /* Scenario default names */
    'scenarioDefaultName.increaseMaterialPrices': 'Increase Material Prices Scenario',
    'scenarioDefaultName.currencyRateChange': 'Currency Rate Change Scenario',
    'scenarioDefaultName.demandDecrease': 'Demand Contraction Scenario',
    'scenarioDefaultName.branchExpansion': 'Branch Expansion Scenario',

    /* Period types */
    'periodType.annual': 'Annual',
    'periodType.quarterly': 'Quarterly',
    'periodType.monthly': 'Monthly',

    /* Connection types */
    'connectionType.oracle': 'Oracle',
    'connectionType.sap': 'SAP',
    'connectionType.erp': 'ERP',
    'connectionType.pms': 'PMS',
    'connectionType.odoo': 'Odoo',
    'connectionType.pos': 'POS',
    'connectionType.woocommerce': 'WooCommerce',
    'connectionType.restApi': 'REST API',
    'connectionType.sftp': 'SFTP',
    'connectionType.custom': 'Custom',

    /* Import types */
    'importType.sales': 'Sales Transactions',
    'importType.expenses': 'Expenses / Ledger Transactions',
    'importType.production': 'Production Records',
    'importType.inventory': 'Inventory Snapshots',
    'importType.gl': 'General Ledger',
    'importType.cashflow': 'Cash Flow Transactions',
    'importType.payroll': 'Payroll Summaries',

    /* Sync schedules */
    'syncSchedule.manual': 'Manual',
    'syncSchedule.hourly': 'Hourly',
    'syncSchedule.daily': 'Daily',
    'syncSchedule.weekly': 'Weekly',
    'syncSchedule.monthly': 'Monthly',

    /* Source systems */
    'sourceSystem.excel': 'Excel',
    'sourceSystem.oracle': 'Oracle',
    'sourceSystem.sap': 'SAP',
    'sourceSystem.erp': 'ERP',
    'sourceSystem.pms': 'PMS',
    'sourceSystem.odoo': 'Odoo',
    'sourceSystem.pos': 'POS',
    'sourceSystem.woocommerce': 'WooCommerce',
    'sourceSystem.manual': 'Manual',
    'sourceSystem.api': 'API',
    'sourceSystem.custom': 'Custom',

    /* Trigger types */
    'triggerType.variancePct': 'Variance Percentage Threshold',
    'triggerType.varianceAmount': 'Variance Absolute Amount Threshold',
    'triggerType.kpiBreach': 'KPI Target Breach',
    'triggerType.budgetApproval': 'Budget Approval Required',
    'triggerType.forecastApproval': 'Forecast Approval Required',
    'triggerType.importFailed': 'Data Import Failed',

    /* Driver types */
    'driverType.headcount': 'Headcount',
    'driverType.unitsSold': 'Units Sold',
    'driverType.sqFt': 'Square Footage',
    'driverType.customers': 'Customers',
    'driverType.transactions': 'Transactions',

    /* Report types */
    'reportType.pl': 'Profit & Loss (P&L)',
    'reportType.cashflow': 'Cash Flow Statement',
    'reportType.grossMargin': 'Gross Margin Analysis',
    'reportType.netProfit': 'Net Profit Margin',
    'reportType.budgetVsActual': 'Budget vs Actuals',
    'reportType.forecastAccuracy': 'Forecast Accuracy',
    'reportType.productProfitability': 'Product Profitability',
    'reportType.branchProfitability': 'Branch / Site Profitability',
    'reportType.factoryCosting': 'Factory Cost Analysis',
    'reportType.inventoryCoverage': 'Inventory Coverage',
    'reportType.slowMovingItems': 'Slow Moving Stock',
    'reportType.wastageAnalysis': 'Standard vs Actual Wastage',
    'reportType.customerProfitability': 'Customer Profitability',
    'reportType.productCostVariance': 'Product Cost Variance',
    'reportType.productionCapacity': 'Production Capacity',
    'reportType.cashFlowForecast': 'Cash Flow Forecast',

    /* Report categories */
    'reportCategory.financial': 'Financial Statements',
    'reportCategory.performance': 'Performance & Variances',
    'reportCategory.operations': 'Operations & Costing',

    /* Dashboard */
    'page.dashboard.title': 'Dashboard',
    'page.dashboard.revenue': 'Total Revenue',
    'page.dashboard.expenses': 'Total Expenses',
    'page.dashboard.grossProfit': 'Gross Profit',
    'page.dashboard.netProfit': 'Net Profit',
    'page.dashboard.cashBalance': 'Cash Balance',
    'page.dashboard.budgetUtilization': 'Budget Utilization',
    'page.dashboard.forecastAccuracy': 'Forecast Accuracy',
    'page.dashboard.topProducts': 'Top Products',
    'page.dashboard.topCustomers': 'Top Customers',
    'page.dashboard.topBranches': 'Top Branches',
    'page.dashboard.revenueTrend': 'Revenue Trend',
    'page.dashboard.expensesTrend': 'Expenses Trend',
    'page.dashboard.grossProfitTrend': 'Gross Profit Trend',
    'page.dashboard.netProfitTrend': 'Net Profit Trend',
    'page.dashboard.cashBalanceTrend': 'Cash Balance Trend',
    'page.dashboard.financialOverview': 'FY {year} financial overview',
    'page.dashboard.ytdLabel': 'Actual YTD',
    'page.dashboard.latestLabel': 'Latest',
    'page.dashboard.actualLabel': 'Actual',
    'page.dashboard.budgetLabel': 'Budget',
    'page.dashboard.forecastLabel': 'Forecast',
    'page.dashboard.netProfitDesc': 'Actual YTD',
    'page.dashboard.budgetUtilDesc': 'Revenue: {rev} / Expense: {exp}',
    'page.dashboard.forecastAccDesc': 'vs. actuals',
    'page.dashboard.expensesYtd': 'Actual YTD',
    'page.dashboard.revenueYtd': 'Actual YTD',
    'page.dashboard.grossProfitYtd': 'Actual YTD',
    'page.dashboard.cashBalanceLatest': 'Latest',
    'page.dashboard.trendDataEmptyTitle': 'No trend data',
    'page.dashboard.trendDataEmptyDesc': 'Actual, budget and forecast data will appear here.',
    'page.dashboard.noDataYet': 'No data yet.',
    'page.dashboard.noCompanyTitle': 'No active company',
    'page.dashboard.noCompanyDesc': 'Select a company from the sidebar to view your dashboard.',
    'page.dashboard.refreshing': 'Refreshing…',
    'page.dashboard.executiveSummary': 'Executive Summary',
    'page.dashboard.ebitda': 'EBITDA',
    'page.dashboard.operatingProfit': 'Operating Profit',
    'page.dashboard.cashFlow': 'Cash Flow',
    'page.dashboard.workingCapital': 'Working Capital',
    'page.dashboard.accountsReceivable': 'Accounts Receivable',
    'page.dashboard.accountsPayable': 'Accounts Payable',
    'page.dashboard.inventoryValue': 'Inventory Value',
    'page.dashboard.inventoryCoverage': 'Inventory Coverage',
    'page.dashboard.productionCost': 'Production Cost',
    'page.dashboard.manufacturingCost': 'Manufacturing Cost',
    'page.dashboard.totalBudget': 'Total Budget',
    'page.dashboard.actualCost': 'Actual Cost',
    'page.dashboard.remainingBudget': 'Remaining Budget',
    'page.dashboard.totalIncome': 'Total Income',
    'page.dashboard.totalCustomers': 'Total Customers',
    'page.dashboard.totalSuppliers': 'Total Suppliers',
    'page.dashboard.totalProducts': 'Total Products',
    'page.dashboard.totalMaterials': 'Total Materials',
    'page.dashboard.totalUsers': 'Total Users',
    'page.dashboard.pendingApprovals': 'Pending Approvals',
    'page.dashboard.notificationCount': 'Notifications',
    'page.dashboard.failedImports': 'Failed Imports',
    'page.dashboard.successfulImports': 'Successful Imports',
    'page.dashboard.exchangeRates': 'Exchange Rates',
    'page.dashboard.marketOverview': 'Market Overview',
    'page.dashboard.lastSync': 'Last Sync',
    'page.dashboard.staleRates': 'Stale Rates',
    'page.dashboard.staleRatesDesc': 'Live APIs unavailable; showing cached rates.',
    'page.dashboard.dailyChange': 'Daily Change',
    'page.dashboard.vsPreviousYear': 'vs Previous Year',
    'page.dashboard.vsPreviousMonth': 'vs Previous Month',
    'page.dashboard.kpiSectionLabel': 'Key Performance Indicators',
    'page.dashboard.revenueVsExpense': 'Revenue vs Expense',
    'page.dashboard.budgetVsActual': 'Budget vs Actual',
    'page.dashboard.profitabilityTrend': 'Profitability Trend',
    'page.dashboard.monthlyComparison': 'Monthly Comparison',
    'page.dashboard.days': 'days',
    'page.dashboard.financialPerformance': 'Financial Performance',
    'page.dashboard.planningForecast': 'Planning & Forecast',
    'page.dashboard.operations': 'Operations',
    'page.dashboard.alertsActions': 'Alerts & Actions',
    'page.dashboard.moduleSummary': 'Module Summary',
    'page.dashboard.noActiveAlerts': 'No active alerts — all clear!',
    'page.dashboard.moduleCompanies': 'Companies',
    'page.dashboard.moduleSites': 'Sites',
    'page.dashboard.moduleUsers': 'Users',
    'page.dashboard.moduleProducts': 'Products',
    'page.dashboard.moduleMaterials': 'Materials',
    'page.dashboard.moduleSuppliers': 'Suppliers',
    'page.dashboard.moduleCustomers': 'Customers',
    'page.dashboard.moduleBoms': 'BOMs',
    'page.dashboard.moduleBudgets': 'Budgets',
    'page.dashboard.moduleForecasts': 'Forecasts',
    'page.dashboard.moduleActuals': 'Actual Imports',
    'page.dashboard.moduleScenarios': 'Scenarios',
    'page.dashboard.moduleAuditLogs': 'Audit Logs',
    'page.dashboard.moduleNotifications': 'Notifications',
    'page.dashboard.filterBar': 'Filters',
    'page.dashboard.periodYtd': 'Year to Date',
    'page.dashboard.periodQ1': 'Q1',
    'page.dashboard.periodQ2': 'Q2',
    'page.dashboard.periodQ3': 'Q3',
    'page.dashboard.periodQ4': 'Q4',
    'page.dashboard.periodLast12': 'Last 12 Months',
    'page.dashboard.lastUpdated': 'Last updated',

    /* Budgets */
    'page.budgets.title': 'Budgets',
    'page.budgets.createTitle': 'Create Budget Cycle',
    'page.budgets.editTitle': 'Edit Budget Cycle',
    'page.budgets.description': 'Create and manage company financial budget cycles.',
    'page.budgets.detailDescription': 'Fill in budget parameters and add detailed line items.',
    'page.budgets.fiscalYearLabel': 'Fiscal Year',
    'page.budgets.periodTypeLabel': 'Period Type',
    'page.budgets.versionLabel': 'Version',
    'page.budgets.totalBudgetedLabel': 'Total budgeted',
    'page.budgets.budgetLinesLabel': 'Budget Lines',
    'page.budgets.addLine': 'Add Line',
    'page.budgets.noLines': 'No budget lines added yet. Click "Add Line".',
    'page.budgets.addBudget': 'Add Budget',
    'page.budgets.importLines': 'Import Budget Lines',
    'page.budgets.searchPlaceholder': 'Search budgets…',
    'page.budgets.emptyTitle': 'No budgets yet',
    'page.budgets.emptyDesc': 'Create a new budget cycle to start financial planning.',
    'page.budgets.submitForApproval': 'Submit for Approval',
    'page.budgets.pendingApproval': 'Pending approval — awaiting review in Approvals.',
    'page.budgets.approve': 'Approve',
    'page.budgets.reject': 'Reject',
    'page.budgets.lockCycle': 'Lock Cycle',
    'page.budgets.revertToDraft': 'Revert to Draft',
    'page.budgets.cycleLocked': 'This cycle is locked and cannot be modified further.',
    'page.budgets.cycleLockedDesc': 'The approved version is final and cannot be modified.',
    'page.budgets.transitionStatus': 'Transition Status:',
    'page.budgets.accountCode': 'Account Code',
    'page.budgets.accountName': 'Account Name',
    'page.budgets.rolledUpTotal': 'Rolled Up Total',
    'page.budgets.directTotal': 'Direct Total',
    'page.budgets.site': 'Site',
    'page.budgets.costCenter': 'Cost Center',
    'page.budgets.productCustomerMaterial': 'Product / Customer / Material',
    'page.budgets.nameLabel': 'Budget Name',
    'page.budgets.deleteConfirmMsg': 'Are you sure you want to delete the budget cycle "{name}"? All associated budget lines will be deleted. This action cannot be undone.',
    'page.budgets.statusUpdated': 'Cycle status updated to {status} successfully.',
    'page.budgets.noLinesDetail': 'No lines defined',
    'page.budgets.noLinesDetailDesc': 'Edit this cycle to add budget lines.',

    /* Forecasts */
    'page.forecasts.title': 'Forecasts',
    'page.forecasts.createTitle': 'Create Forecast Cycle',
    'page.forecasts.editTitle': 'Edit Forecast Cycle',
    'page.forecasts.description': 'Create and manage forecast cycles.',
    'page.forecasts.basePeriodLabel': 'Base Period Start',
    'page.forecasts.methodLabel': 'Method',
    'page.forecasts.linkedScenario': 'Linked Scenario',
    'page.forecasts.none': 'None',
    'page.forecasts.totalForecasted': 'Total forecasted',
    'page.forecasts.forecastLines': 'Forecast Lines',
    'page.forecasts.addLine': 'Add Line',
    'page.forecasts.noLines': 'No lines added yet. Click "Add Line".',
    'page.forecasts.addForecast': 'Add Forecast',
    'page.forecasts.importLines': 'Import Forecast Lines',
    'page.forecasts.searchPlaceholder': 'Search forecasts…',
    'page.forecasts.emptyTitle': 'No forecasts yet',
    'page.forecasts.emptyDesc': 'Create a new forecast cycle to start rolling analysis.',
    'page.forecasts.generateLines': 'Generate Forecast Lines',
    'page.forecasts.approvedDone': 'Approved — Final Version',
    'page.forecasts.approvedDesc': 'The forecast has been approved by the CFO. The approved version is final and cannot be modified.',
    'page.forecasts.lockedDesc': 'The forecast is locked and cannot be modified.',
    'page.forecasts.driverType': 'Driver Type',
    'page.forecasts.deleteConfirmMsg': 'Are you sure you want to delete the forecast cycle "{name}"? All associated lines will be deleted. This action cannot be undone.',
    'page.forecasts.statusUpdated': 'Forecast status updated to {status} successfully.',
    'page.forecasts.noLinesDetail': 'No lines defined',

    /* Scenarios */
    'page.scenarios.title': 'Scenario Planning',
    'page.scenarios.description': 'Simulate business planning decisions and sensitivity analysis.',
    'page.scenarios.createTitle': 'New Scenario Model',
    'page.scenarios.editTitle': 'Edit Scenario Model',
    'page.scenarios.scenarioModels': 'Scenario Models',
    'page.scenarios.simulationPreview': 'Impact Simulation Preview',
    'page.scenarios.sensitivitySimulator': 'Sensitivity Simulator',
    'page.scenarios.simulationSetup': 'Simulation Setup',
    'page.scenarios.baselineType': 'Baseline Type',
    'page.scenarios.budgetCycle': 'Budget Cycle',
    'page.scenarios.forecastCycle': 'Forecast Cycle',
    'page.scenarios.selectCycle': 'Select Planning Cycle',
    'page.scenarios.chooseCycle': 'Choose cycle...',
    'page.scenarios.scenarioModelTemplate': 'Scenario Model Template',
    'page.scenarios.selectTemplate': 'Select template...',
    'page.scenarios.simulationBlocked': 'Simulation Blocked',
    'page.scenarios.simulationFailed': 'Simulation Failed',
    'page.scenarios.runSimulation': 'Run Impact Simulation',
    'page.scenarios.readyToSimulate': 'Ready to simulate',
    'page.scenarios.readyToSimulateDesc': 'Configure baselines and scenario models, then trigger simulation to view impact analysis.',
    'page.scenarios.baselineAmount': 'Baseline Amount',
    'page.scenarios.simulatedProjection': 'Simulated Projection',
    'page.scenarios.simulatedVariance': 'Simulated Variance',
    'page.scenarios.itemizedVariances': 'Projected Itemized Variances',
    'page.scenarios.account': 'Account',
    'page.scenarios.month': 'Month',
    'page.scenarios.originalAmt': 'Original Amt',
    'page.scenarios.simulatedAmt': 'Simulated Amt',
    'page.scenarios.variance': 'Variance',
    'page.scenarios.searchPlaceholder': 'Search templates…',
    'page.scenarios.emptyTitle': 'No scenario models yet',
    'page.scenarios.emptyDesc': 'Define a scenario model (like material costs shift) to preview how it affects your bottom line.',
    'page.scenarios.addScenario': 'Add Scenario',
    'page.scenarios.scenarioName': 'Scenario Model Name',
    'page.scenarios.scenarioType': 'Scenario Type',
    'page.scenarios.namePlaceholder': 'e.g. Material Price Shift Q4',
    'page.scenarios.predefinedTemplates': 'Predefined Scenario Templates',
    'page.scenarios.percentageIncrease': 'Percentage Price Increase (%)',
    'page.scenarios.percentageDecrease': 'Percentage Demand Decrease (%)',
    'page.scenarios.targetMaterials': 'Target Materials (Optional - empty applies to all)',
    'page.scenarios.fromCurrency': 'From Currency',
    'page.scenarios.toCurrency': 'To Currency',
    'page.scenarios.newRate': 'New Exchange Rate',
    'page.scenarios.targetSuppliers': 'Target Suppliers (Optional)',
    'page.scenarios.targetAccounts': 'Target Accounts (Optional)',
    'page.scenarios.targetProducts': 'Target Products (Optional - empty applies to all)',
    'page.scenarios.siteName': 'Simulated Branch / Site Name',
    'page.scenarios.annualRevenue': 'Annual Revenue Amount',
    'page.scenarios.annualExpense': 'Annual Expense Amount',
    'page.scenarios.revenueAccount': 'Revenue Account',
    'page.scenarios.expenseAccount': 'Expense Account',
    'page.scenarios.saveChanges': 'Save Changes',
    'page.scenarios.createScenario': 'Create Scenario',
    'page.scenarios.deleteConfirmMsg': 'Are you sure you want to delete the scenario model "{name}"? All saved settings will be deleted. This cannot be undone.',
    'page.scenarios.lockedTitle': 'Scenario Planning is Locked',
    'page.scenarios.lockedDesc': 'Scenario simulation, sensitivity analysis and impact projecting are exclusive to the Business and Enterprise tiers.',
    'page.scenarios.noCompanyTitle': 'No active company',
    'page.scenarios.noCompanyDesc': 'Please select a company from the sidebar before planning scenarios.',
    'page.scenarios.records': 'records',
    'page.scenarios.pleaseSelectCycle': 'Please select a planning cycle.',
    'page.scenarios.pleaseSelectTemplate': 'Please select a scenario template model.',
    'page.scenarios.templateNotFound': 'Selected scenario model not found.',
    'page.scenarios.assumptionsMissing': 'Scenario assumptions are missing.',
    'page.scenarios.pctInvalid': 'Percentage is missing or invalid in scenario settings.',
    'page.scenarios.currMissing': 'Exchange currencies (From/To) are missing in rate settings.',
    'page.scenarios.rateInvalid': 'New exchange rate is missing or invalid in rate settings.',
    'page.scenarios.siteMissing': 'Simulated branch/site name is missing in branch expansion settings.',
    'page.scenarios.revenueMissing': 'Annual revenue amount is missing or invalid in branch expansion settings.',
    'page.scenarios.expenseMissing': 'Annual expense amount is missing or invalid in branch expansion settings.',
    'page.scenarios.revAccMissing': 'Revenue GL Account is missing in branch expansion settings.',
    'page.scenarios.expAccMissing': 'Expense GL Account is missing in branch expansion settings.',
    'page.scenarios.invalidSubtype': 'Invalid scenario subtype: {sub}',

    /* AI Scenario Planner */
    'page.scenarios.aiPlanner': 'AI Scenario Planner',
    'page.scenarios.generateAiScenario': 'Generate AI Scenario',
    'page.scenarios.aiSuggestionsUnavailable': 'AI suggestions unavailable. Please configure GEMINI_API_KEY.',
    'page.scenarios.applyToScenario': 'Apply to Scenario',
    'page.scenarios.expectedImpact': 'Expected Impact',
    'page.scenarios.recommendedActions': 'Recommended Actions',
    'page.scenarios.confidence': 'Confidence',
    'page.scenarios.aiGenerating': 'Generating AI scenarios...',
    'page.scenarios.aiGenerateFailed': 'Failed to generate AI scenarios.',
    'page.scenarios.assumptions': 'Assumptions',
    'page.scenarios.simulationInputs': 'Simulation Inputs',
    /* AI Scenario type badges */
    'page.scenarios.typeMaterialCost': 'Material Cost',
    'page.scenarios.typeCurrency': 'Currency',
    'page.scenarios.typeDemand': 'Demand',
    'page.scenarios.typeExpansion': 'Expansion',
    'page.scenarios.typeMixed': 'Mixed',
    /* AI Scenario impact labels */
    'page.scenarios.impactRevenue': 'Revenue',
    'page.scenarios.impactCosts': 'Costs',
    'page.scenarios.impactGrossMargin': 'Gross Margin',
    'page.scenarios.impactNetProfit': 'Net Profit',
    'page.scenarios.impactCashFlow': 'Cash Flow',

    /* Scenario Costing Impact */
    'page.scenarios.costingImpact': 'Costing Impact',
    'page.scenarios.costingImpactDesc': 'Preview how this scenario affects product costs and margins.',
    'page.scenarios.noCostingData': 'No Costing Data',
    'page.scenarios.noCostingDataDesc': 'No product costing data available for this scenario.',
    'page.scenarios.before': 'Before',
    'page.scenarios.after': 'After',
    'page.scenarios.marginChange': 'Margin Change',
    'page.scenarios.affectedProducts': 'Affected Products',
    'page.scenarios.productName': 'Product',
    'page.scenarios.currentMargin': 'Current Margin',
    'page.scenarios.projectedMargin': 'Projected Margin',
    'page.scenarios.marginDelta': 'Margin Delta',
    'page.scenarios.positiveImpact': 'Positive Impact',
    'page.scenarios.negativeImpact': 'Negative Impact',
    'page.scenarios.neutralImpact': 'Neutral',
    'page.scenarios.costingBreakdown': 'Costing Breakdown',
    'page.scenarios.materialCostChange': 'Material Cost Change',
    'page.scenarios.laborCostChange': 'Labor Cost Change',
    'page.scenarios.overheadCostChange': 'Overhead Cost Change',
    'page.scenarios.profitImpact': 'Profit Impact',
    'page.scenarios.primaryDriver': 'Primary Driver',
    'page.scenarios.comparisonTab': 'Scenario Comparison',
    'page.scenarios.previousYear': 'Previous Year',
    'page.scenarios.currentYear': 'Current Year',
    'page.scenarios.selectScenario': 'Select Scenario',
    'page.scenarios.category': 'Category',

    /* Forecast Costing Summary */
    'page.forecasts.costingSummary': 'Costing Summary',
    'page.forecasts.costingSummaryDesc': 'Cost and margin analysis for this forecast.',
    'page.forecasts.noCostingData': 'No Costing Data',
    'page.forecasts.noCostingDataDesc': 'No product costing data available for this forecast cycle.',
    'page.forecasts.totalRevenue': 'Total Revenue',
    'page.forecasts.totalCOGS': 'Total COGS',
    'page.forecasts.grossMargin': 'Gross Margin',
    'page.forecasts.forecastMargin': 'Forecast Margin',
    'page.forecasts.marginTarget': 'Margin Target',
    'page.forecasts.marginStatus': 'Margin Status',
    'page.forecasts.aboveTarget': 'Above Target',
    'page.forecasts.belowTarget': 'Below Target',
    'page.forecasts.onTarget': 'On Target',
    'page.forecasts.productMarginBreakdown': 'Product Margin Breakdown',
    'page.forecasts.topProducts': 'Top Products',
    'page.forecasts.lowMarginProducts': 'Low Margin Products',
    'page.forecasts.negativeMarginProducts': 'Negative Margin Products',
    'page.forecasts.costPerUnit': 'Cost/Unit',
    'page.forecasts.quantity': 'Quantity',

    /* Year Comparison */
    'page.yearComparison.title': 'Year-over-Year Comparison',
    'page.yearComparison.description': 'Compare financial performance across years.',
    'page.yearComparison.currentYear': 'Current Year',
    'page.yearComparison.previousYear': 'Previous Year',
    'page.yearComparison.selectYears': 'Select Years',
    'page.yearComparison.revenue': 'Revenue',
    'page.yearComparison.cogs': 'COGS',
    'page.yearComparison.grossProfit': 'Gross Profit',
    'page.yearComparison.expenses': 'Expenses',
    'page.yearComparison.netProfit': 'Net Profit',
    'page.yearComparison.grossMargin': 'Gross Margin',
    'page.yearComparison.netMargin': 'Net Margin',
    'page.yearComparison.varianceAmount': 'Variance Amount',
    'page.yearComparison.variancePercent': 'Variance %',
    'page.yearComparison.trend': 'Trend',
    'page.yearComparison.trendUp': 'Improving',
    'page.yearComparison.trendDown': 'Declining',
    'page.yearComparison.trendStable': 'Stable',
    'page.yearComparison.statusImproving': 'Improving',
    'page.yearComparison.statusDeclining': 'Declining',
    'page.yearComparison.statusStable': 'Stable',
    'page.yearComparison.monthlyComparison': 'Monthly Comparison',
    'page.yearComparison.productComparison': 'Product Comparison',
    'page.yearComparison.overallSummary': 'Overall Summary',
    'page.yearComparison.month': 'Month',
    'page.yearComparison.current': 'Current',
    'page.yearComparison.previous': 'Previous',
    'page.yearComparison.emptyTitle': 'No comparison data',
    'page.yearComparison.emptyDesc': 'Select two years to compare financial performance.',
    'page.yearComparison.noCompanyTitle': 'No active company',
    'page.yearComparison.noCompanyDesc': 'Please select a company from the sidebar before viewing year comparison.',
    'page.yearComparison.costLabel': 'Cost',
    'page.yearComparison.marginLabel': 'Margin',
    'page.yearComparison.revenueLabel': 'Revenue',
    'page.yearComparison.netProfitLabel': 'Net Profit',

    /* Dashboard Costing Section */
    'page.dashboard.costingOverview': 'Product Costing Overview',
    'page.dashboard.costingOverviewDesc': 'Key product costing metrics and analysis.',
    'page.dashboard.totalProductsCosted': 'Products Costed',
    'page.dashboard.avgGrossMargin': 'Avg Gross Margin',
    'page.dashboard.avgNetMargin': 'Avg Net Margin',
    'page.dashboard.totalCostOfGoods': 'Total Cost of Goods',
    'page.dashboard.topMarginProducts': 'Top Margin Products',
    'page.dashboard.lowMarginProducts': 'Low Margin Products',
    'page.dashboard.costBreakdown': 'Cost Breakdown',
    'page.dashboard.marginTrend': 'Margin Trend',
    'page.dashboard.costBreakdownByCategory': 'Cost Breakdown by Category',
    'page.dashboard.rawMaterialCost': 'Raw Materials',
    'page.dashboard.packagingCost': 'Packaging',
    'page.dashboard.laborCost': 'Labor',
    'page.dashboard.overheadCost': 'Overhead',
    'page.dashboard.warehouseCost': 'Warehouse',
    'page.dashboard.freightCost': 'Freight',
    'page.dashboard.sellingCost': 'Selling',
    'page.dashboard.viewAllProducts': 'View All Products',
    'page.dashboard.costingDetails': 'Costing Details',

    /* Alert i18n keys */
    'alert.costing.forecastNegativeMargin.title': 'Forecast Negative Margin',
    'alert.costing.forecastNegativeMargin.message': 'Forecasted margin for {product} in cycle {cycle} is negative at {margin}%. Revenue: {revenue}, COGS: {cogs}.',
    'alert.costing.forecastLowMargin.title': 'Forecast Low Margin',
    'alert.costing.forecastLowMargin.message': 'Forecasted margin for {product} in cycle {cycle} is below target at {margin}%.',

    /* ── Dashboard costing section ─────────────────────────────────────── */
    'page.dashboard.costingSectionTitle': 'Enterprise Costing & Profitability',
    'page.dashboard.costingUnavailable': 'Costing summary data is currently unavailable',
    'page.dashboard.costingAvgProductCost': 'Avg Product Cost',
    'page.dashboard.costingAvgProductCostTip': 'Average standard cost per unit for all finished goods',
    'page.dashboard.costingHighestCostProduct': 'Highest Cost Product',
    'page.dashboard.costingHighestCostProductTip': 'Finished good with the highest standard manufacturing cost',
    'page.dashboard.costingHighCost': 'High Cost',
    'page.dashboard.costingLowestCostProduct': 'Lowest Cost Product',
    'page.dashboard.costingLowestCostProductTip': 'Finished good with the lowest standard manufacturing cost',
    'page.dashboard.costingHighestMarginProduct': 'Highest Margin Product',
    'page.dashboard.costingHighestMarginProductTip': 'Finished good with the highest standard net margin percentage',
    'page.dashboard.costingHighMargin': 'High Margin',
    'page.dashboard.costingLowestMarginProduct': 'Lowest Margin Product',
    'page.dashboard.costingLowestMarginProductTip': 'Finished good with the lowest standard net margin percentage',
    'page.dashboard.costingLowMargin': 'Low Margin',
    'page.dashboard.costingMaterialCost': 'Material Cost',
    'page.dashboard.costingMaterialCostTip': 'Average raw materials cost component share',
    'page.dashboard.costingPackagingCost': 'Packaging Cost',
    'page.dashboard.costingPackagingCostTip': 'Average packaging materials cost component share',
    'page.dashboard.costingManufacturingCost': 'Manufacturing Cost',
    'page.dashboard.costingManufacturingCostTip': 'Average direct labor and manufacturing overhead cost share',
    'page.dashboard.costingWastageRate': 'Wastage Rate',
    'page.dashboard.costingWastageRateTip': 'Average production recipe wastage and scrap rate',
    'page.dashboard.costingHighWaste': 'High Waste',
    'page.dashboard.costingTrendTitle': 'Average Product Cost Trend (Last 6 Months)',
    'page.dashboard.costingNoTrendData': 'No historical trend data available',
    'page.dashboard.costingAvgStandard': 'Avg Standard',
    'page.dashboard.costingAvgActual': 'Avg Actual',
    'page.dashboard.costingTop10Profitable': 'Top 10 Profitable Products',
    'page.dashboard.costingTop10Loss': 'Top 10 Loss / Low Margin Products',
    'page.dashboard.costingNoSalesData': 'No sales data yet',
    'page.dashboard.costingVarianceTitle': 'Cost Variance & Performance Control',
    'page.dashboard.costingVarianceDesc': 'This section integrates standard cost estimations from production recipe BOMs with actual imported raw material prices and overhead allocations. Click on any card KPI to drill down and trace cost variances from the finished product level down to the underlying material imports.',

    /* Reports */
    'page.reports.title': 'Reports & Analytics',
    'page.reports.description': 'Run real-time intelligence reports generated from ledgers, BOMs, and forecasts.',
    'page.reports.financialStatements': 'Financial Statements',
    'page.reports.performanceVariances': 'Performance & Variances',
    'page.reports.operationsCosting': 'Operations & Costing',
    'page.reports.filterFiscalYear': 'Fiscal Year',
    'page.reports.filterMonth': 'Month',
    'page.reports.filterSite': 'Target Site',
    'page.reports.filterProduct': 'Product SKU',
    'page.reports.filterCustomer': 'Customer',
    'page.reports.recordsRetrieved': '{n} Records Retrieved',
    'page.reports.exportCsv': 'Export CSV',
    'page.reports.refresh': 'Refresh',
    'page.reports.emptyTitle': 'No report entries found',
    'page.reports.emptyDesc': 'Adjust your filters or ensure ledger actuals and forecast periods are loaded.',
    'page.reports.noCompanyTitle': 'No active company',
    'page.reports.noCompanyDesc': 'Please select a company from the sidebar before viewing reports.',

    /* Settings */
    'page.settings.title': 'Settings',
    'page.settings.description': 'Manage company configuration and session preferences.',
    'page.settings.companyProfile': 'Company Profile',
    'page.settings.companyProfileDesc': 'Active company: {name} · ID {id}',
    'page.settings.activeSession': 'Active Session',
    'page.settings.activeSessionDesc': 'Current authenticated user and tenant details — read only',
    'page.settings.companyName': 'Company Name',
    'page.settings.companyCode': 'Company Code',
    'page.settings.defaultCurrency': 'Default Currency',
    'page.settings.fiscalYearStart': 'Fiscal Year Start Month',
    'page.settings.selectCurrency': '— Select currency —',
    'page.settings.companyId': 'Company ID',
    'page.settings.tenantId': 'Tenant ID',
    'page.settings.fullName': 'Full Name',
    'page.settings.emailAddress': 'Email Address',
    'page.settings.role': 'Role',
    'page.settings.userId': 'User ID',
    'page.settings.activeCompanyId': 'Active Company ID',
    'page.settings.sessionDisclaimer': 'Session details are managed by the authentication system and cannot be modified here. To change your password or email, contact your tenant administrator.',
    'page.settings.aiIntegration': 'AI Integration',
    'page.settings.aiIntegrationDesc': 'Configure AI-powered scenario planning and analysis',
    'page.settings.configureAi': 'Configure AI Settings',
    'page.settings.discardReload': 'Discard & reload',
    'page.settings.saving': 'Saving…',
    'page.settings.saveChanges': 'Save Changes',
    'page.settings.savedSuccess': 'Company profile updated successfully.',
    'page.settings.companies': 'Companies',
    'page.settings.users': 'Users',
    'page.settings.branches': 'Branches',
    'page.settings.unlimited': 'Unlimited',
    'page.settings.dashboardLabel': 'Dashboard',

    /* Page titles */
    'page.variance.title': 'Variance Analysis',
    'page.inventory.title': 'Inventory',
    'page.approvals.title': 'Approvals',
    'page.approvals.description': 'Review and manage approval requests',
    'page.approvals.all': 'All',
    'page.approvals.pending': 'Pending',
    'page.approvals.approved': 'Approved',
    'page.approvals.rejected': 'Rejected',
    'page.approvals.refresh': 'Refresh',
    'page.approvals.entityType': 'Entity Type',
    'page.approvals.entityId': 'Entity ID',
    'page.approvals.status': 'Status',
    'page.approvals.requestedBy': 'Requested By',
    'page.approvals.createdAt': 'Created At',
    'page.approvals.noApprovals': 'No approval requests yet',
    'page.approvals.noApprovalsDesc': 'No approval requests have been created yet.',
    'page.approvals.noApprovalsFriendly': 'No approval requests yet. Submit a budget or forecast for approval to see it here.',
    'page.approvals.viewEntity': 'View details',
    'page.approvals.noFilteredResults': 'No {status} approval requests.',
    'page.approvals.confirmApproval': 'Confirm Approval',
    'page.approvals.rejectRequest': 'Reject Request',
    'page.approvals.confirmApprovalDesc': 'Approve the {entityType} request (ID: {entityId})?',
    'page.approvals.rejectRequestDesc': 'Provide a reason for rejecting the {entityType} request (ID: {entityId}).',
    'page.approvals.cancel': 'Cancel',
    'page.approvals.approve': 'Approve',
    'page.approvals.reject': 'Reject',
    'page.approvals.reasonRequired': 'Reason (required)',
    'page.approvals.rejectPlaceholder': 'Explain why this request is being rejected...',
    'page.approvals.commentOptional': 'Comment (optional)',
    'page.approvals.commentPlaceholder': 'Add a note...',
    'page.promotions.title': 'Promotions',
    'page.rawMaterialPrices.title': 'Raw Material Prices',
    'page.excelIntegration.title': 'Excel Integration',
    'page.excelIntegration.description': 'Upload an Excel workbook to automatically import data into your ERP. The app adapts to your Excel structure.',
    'page.excelIntegration.uploadButton': 'Upload Workbook',
    'page.excelIntegration.dragDrop': 'Drag & drop your Excel file here, or',
    'page.excelIntegration.browse': 'browse',
    'page.excelIntegration.analyzing': 'Analyzing workbook structure...',
    'page.excelIntegration.readyToImport': 'Ready to Import',
    'page.excelIntegration.importNow': 'Import Now',
    'page.excelIntegration.dryRun': 'Dry Run',
    'page.excelIntegration.skipErrors': 'Skip Rows with Errors',
    'page.excelIntegration.importComplete': 'Import Complete',
    'page.excelIntegration.importFailed': 'Import Failed',
    'page.excelIntegration.rowsInserted': 'rows inserted',
    'page.excelIntegration.rowsFailed': 'rows failed',
    'page.excelIntegration.duration': 'Duration',
    'page.excelIntegration.sheetsDetected': 'Sheets Detected',
    'page.excelIntegration.warnings': 'Warnings',
    'page.excelIntegration.noWarnings': 'No warnings',
    'page.excelIntegration.errors': 'Errors',
    'page.excelIntegration.noErrors': 'No errors',
    'page.excelIntegration.sheetName': 'Sheet Name',
    'page.excelIntegration.module': 'ERP Module',
    'page.excelIntegration.rows': 'Rows',
    'page.excelIntegration.status': 'Status',
    'page.excelIntegration.valid': 'Valid',
    'page.excelIntegration.invalid': 'Invalid',
    'page.excelIntegration.duplicate': 'Duplicate',
    'page.excelIntegration.unmappedModule': 'Unmapped Module',
    'page.excelIntegration.manualMapping': 'Manual Mapping Required',
    'page.excelIntegration.backToUpload': 'Back to Upload',
    'page.excelIntegration.templateDownloads': 'Download Templates',
    'page.excelIntegration.templateWarning': 'Use this exact template for best import results. The templates match the client workbook structure with the correct sheet names, column order, and data types.',
    'page.excelIntegration.downloadClientWorkbook': 'Download Full Workbook Template',
    'page.excelIntegration.downloadModuleTemplate': 'Download Module Template',
    'page.excelIntegration.importErrorTitle': 'Import cannot proceed',
    'page.excelIntegration.importErrorSubtitle': 'Some required master data is missing. Please complete the steps below.',
    'page.excelIntegration.downloadRequiredMaster': 'Download Required Master Data Template',
    'page.excelIntegration.goToExcelIntegration': 'Go to Excel Integration',
    'page.actualImports.title': 'Actual Imports',
    'page.companies.title': 'Companies',
    'page.sites.title': 'Sites',
    'page.units.title': 'Units of Measurement',
    'page.accounts.title': 'Chart of Accounts',
    'page.costCenters.title': 'Cost Centers',
    'page.productCategories.title': 'Product Categories',
    'page.suppliers.title': 'Suppliers',
    'page.customerSectors.title': 'Customer Sectors',
    'page.customerSectors.description': 'Manage customer sector/industry classifications.',
    'page.customerSectors.emptyTitle': 'No sectors yet',
    'page.customerSectors.emptyDescription': 'Add your first customer sector to get started.',
    'page.customerSectors.sectorCode': 'Sector Code',
    'page.customerSectors.sectorName': 'Sector Name',
    'page.customerSectors.createSector': 'Create Sector',
    'page.customerPriceLists.title': 'Customer Price Lists',
    'page.customerPriceLists.description': 'Manage customer-specific price lists with monthly pricing.',
    'page.customerPriceLists.emptyTitle': 'No price lists yet',
    'page.customerPriceLists.emptyDescription': 'Add your first price list to get started.',
    'page.customerPriceLists.priceListName': 'Price List Name',
    'page.customerPriceLists.createPriceList': 'Create Price List',
    'page.customerMonthlyDiscounts.title': 'Customer Monthly Discounts',
    'page.customerMonthlyDiscounts.description': 'Manage monthly discount configurations per customer.',
    'page.customerMonthlyDiscounts.emptyTitle': 'No discounts yet',
    'page.customerMonthlyDiscounts.emptyDescription': 'Add your first customer discount to get started.',
    'page.customerMonthlyDiscounts.createDiscount': 'Create Discount',
    'page.sectorMonthlyDiscounts.title': 'Sector Monthly Discounts',
    'page.sectorMonthlyDiscounts.description': 'Manage monthly discount configurations per customer sector.',
    'page.sectorMonthlyDiscounts.emptyTitle': 'No discounts yet',
    'page.sectorMonthlyDiscounts.emptyDescription': 'Add your first sector discount to get started.',
    'page.sectorMonthlyDiscounts.createDiscount': 'Create Discount',
    'page.customers.title': 'Customers',
    'page.products.title': 'Products',
    'page.materials.title': 'Materials',
    'page.bomRecipes.title': 'BOM Recipes',
    'page.kpiTargets.title': 'KPI Targets',
    'page.notificationRules.title': 'Notification Rules',
    'page.auditLogs.title': 'Audit Logs',
    'page.users.title': 'Users',
    'page.tenants.title': 'Tenants',
    'page.tenants.description': 'Manage system tenants and multi-tenant configuration.',
    'page.tenants.emptyTitle': 'No tenants yet',
    'page.tenants.emptyDescription': 'Create your first tenant to get started.',
    'page.tenants.createTenant': 'Create Tenant',
    'page.tenants.editTenant': 'Edit Tenant',
    'page.tenants.tenantName': 'Tenant Name',
    'page.tenants.slug': 'Slug',
    'page.tenants.slugPlaceholder': 'e.g. acme-corp',
    'page.tenants.deleteConfirmMsg': 'Are you sure you want to delete this tenant? This action cannot be undone.',
    'page.tenants.accessDenied': 'Access Denied',
    'page.tenants.accessDeniedDesc': 'Super Admin access is required to manage tenants.',
    'page.roles.title': 'Roles',
    'page.roles.description': 'Manage system roles and their permissions.',
    'page.roles.emptyTitle': 'No roles yet',
    'page.roles.emptyDescription': 'Create your first role to get started.',
    'page.roles.createRole': 'Create Role',
    'page.roles.editRole': 'Edit Role',
    'page.roles.roleName': 'Role Name',
    'page.roles.permissions': 'Permissions',
    'page.roles.permissionsPlaceholder': '{"users": ["read", "write"], "budgets": ["read"]}',
    'page.roles.usersCount': 'Users',
    'page.roles.deleteConfirmMsg': 'Are you sure you want to delete this role? This action cannot be undone.',
    'page.roles.accessDenied': 'Access Denied',
    'page.roles.accessDeniedDesc': 'Super Admin access is required to manage roles.',
    'page.exchangeRates.title': 'Exchange Rates',
    'page.connections.title': 'Connections',
    'page.importMappings.title': 'Import Mappings',
    'page.productionPlanning.title': 'Production Planning',
    'page.headcountPlans.title': 'Headcount Plans',
    'page.modules.title': 'Modules',
    'page.notifications.title': 'Notifications',
    'page.notifications.inboxTab': 'Notifications Inbox',
    'page.notifications.rulesTab': 'Alert Rules',
    'page.notifications.description': 'System notifications and compliance warnings.',
    'page.notifications.emptyTitle': 'Inbox is clean!',
    'page.notifications.emptyDescription': 'No new notifications. Everything matches standard tolerances.',

    'page.notifications.alerts': 'Alerts',
    'page.notifications.markAllRead': 'Mark All Read',
    'page.notifications.archive': 'Archive',
    'page.notifications.unreadCount': '{count} unread',
    'page.notifications.noAlerts': 'No alerts',
    'page.notifications.noAlertsDesc': 'All clear! No active alerts at this time.',
    'page.notifications.alertLow': 'Low',
    'page.notifications.alertMedium': 'Medium',
    'page.notifications.alertHigh': 'High',
    'page.notifications.alertCritical': 'Critical',
    'page.notifications.categoryBudget': 'Budget',
    'page.notifications.categoryInventory': 'Inventory',
    'page.notifications.categoryApproval': 'Approval',
    'page.notifications.categoryImport': 'Import',
    'page.notifications.categoryExchange': 'Exchange Rate',
    'page.notifications.categorySystem': 'System',
    'page.notifications.categoryProduction': 'Production',
    'page.notifications.categoryForecast': 'Forecast',
    'page.notifications.filterAll': 'All',
    'page.notifications.filterUnread': 'Unread',
    'page.notifications.filterRead': 'Read',
    'page.notifications.filterArchived': 'Archived',
    'page.notifications.viewAlerts': 'View Alerts',
    'page.notifications.markRead': 'Mark as Read',
    'page.notifications.delete': 'Delete',
    'page.notifications.selectAll': 'Select All',
    'page.notifications.deselectAll': 'Deselect All',
    'page.notifications.selectedCount': '{count} selected',
    'page.notifications.markSelectedRead': 'Mark as Read',
    'page.notifications.archiveSelected': 'Archive',
    'page.notifications.deleteSelected': 'Delete',
    'page.notifications.bulkDeleteConfirm': 'Are you sure you want to delete {count} alert(s)? This action cannot be undone.',
    'page.notifications.groupToday': 'Today',
    'page.notifications.groupYesterday': 'Yesterday',
    'page.notifications.groupThisWeek': 'This Week',
    'page.notifications.groupEarlier': 'Earlier',
    'page.notifications.notificationsCount': '{count} notifications',

    /* Actual Imports */
    'page.actualImports.description': 'Import accounting transactions from ERP or spreadsheets.',
    'page.actualImports.importButton': 'Import actuals',
    'page.actualImports.searchPlaceholder': 'Search imports…',
    'page.actualImports.colTypeSource': 'Type / Source',
    'page.actualImports.colPeriodCover': 'Period Cover',
    'page.actualImports.colUploadedAt': 'Uploaded At',
    'page.actualImports.emptyTitle': 'No data imported',
    'page.actualImports.emptyDesc': 'Begin by pasting transaction rows to map actual expenditures and sales.',
    'page.actualImports.detailTitle': 'Import #{id}',
    'page.actualImports.cardImportTypeSource': 'Import Type / Source',
    'page.actualImports.cardImportPeriod': 'Import Period',
    'page.actualImports.cardUploadedDate': 'Uploaded Date',
    'page.actualImports.cardLinesImported': 'Lines Imported',
    'page.actualImports.verifyFinalize': 'Verify & Finalize:',
    'page.actualImports.runValidation': 'Run Validation check',
    'page.actualImports.postLedgerLines': 'Post Ledger Lines',
    'page.actualImports.linesPosted': 'Lines posted to ledger. Transaction locked.',
    'page.actualImports.validationErrorLog': 'Validation Failure Log',
    'page.actualImports.importedLines': 'Imported Actual Lines',
    'page.actualImports.noLines': 'No lines loaded',
    'page.actualImports.noLinesDesc': 'No valid items loaded in this import cycle.',
    'page.actualImports.lineDate': 'Date',
    'page.actualImports.lineAccount': 'Account',
    'page.actualImports.lineSite': 'Site',
    'page.actualImports.lineCC': 'CC',
    'page.actualImports.lineDimension': 'Dimension',
    'page.actualImports.lineRefNo': 'Ref No',
    'page.actualImports.lineQty': 'Qty',
    'page.actualImports.linePrice': 'Price',
    'page.actualImports.lineAmount': 'Amount',
    'page.actualImports.codePrefix': 'Code: {code}',
    'page.actualImports.wizardTitle': 'Import Actual Ledger Data',
    'page.actualImports.wizardDesc': 'Configure actual ledger import and paste spreadsheet cells.',
    'page.actualImports.step1Label': 'Setup Source',
    'page.actualImports.step2Label': 'Paste Ledger Data',
    'page.actualImports.step3Label': 'Preview & Upload',
    'page.actualImports.sourceSystem': 'Source System',
    'page.actualImports.importType': 'Import Type',
    'page.actualImports.periodFrom': 'Period From',
    'page.actualImports.periodTo': 'Period To',
    'page.actualImports.mappingTemplate': 'Mapping Template',
    'page.actualImports.selectTemplate': 'Select template...',
    'page.actualImports.nextPasteData': 'Next: Paste Data',
    'page.actualImports.orUploadCsv': 'Or Upload CSV File Directly',
    'page.actualImports.pastedGridCells': 'Pasted Grid Cells (Tab/Comma separated, including headers)',
    'page.actualImports.csvPlaceholder': 'e.g.\nAccount Code,Amount,Date,Reference\n6010,4500,2025-01-12,REF-001',
    'page.actualImports.backSetup': 'Back: Setup',
    'page.actualImports.nextPreview': 'Next: Preview Mapping',
    'page.actualImports.previewRow': 'Row',
    'page.actualImports.previewAccountId': 'Account ID',
    'page.actualImports.previewAmount': 'Amount',
    'page.actualImports.previewDate': 'Date',
    'page.actualImports.previewStatus': 'Status / Error Logs',
    'page.actualImports.analyzingSchema': 'Analyzing schema and mapping translations...',
    'page.actualImports.resolved': 'Resolved',
    'page.actualImports.noPreviewResolved': 'No preview lines resolved. Check mapping template.',
    'page.actualImports.uploadValidate': 'Upload & Validate',
    'page.actualImports.backPasteData': 'Back: Paste Data',
    'page.actualImports.previewResolution': 'Preview Resolution ({valid} / {total} Valid)',
    'page.actualImports.deleteConfirm': 'Are you sure you want to delete this import? Pasted lines will be removed. This cannot be undone.',
    'page.actualImports.backToList': 'Back to List',
    'page.actualImports.retrieving': 'Retrieving actual imports...',
    'page.actualImports.fetchFailed': 'Failed to fetch actual imports.',
    'page.actualImports.validateFailed': 'Validation failed.',
    'page.actualImports.validateSuccess': 'Validation completed successfully.',
    'page.actualImports.postSuccess': 'Ledger lines posted successfully.',
    'page.actualImports.deleteSuccess': 'Actuals import deleted successfully.',
    'page.actualImports.importCreated': 'Actuals import created successfully.',
    'page.actualImports.fileLoaded': 'Loaded {name} successfully.',
    'page.actualImports.noCompanyDesc': 'Please select a company from the sidebar before importing actual data.',
    'page.actualImports.pasteValidationError': 'Ensure you paste valid spreadsheet rows.',
    'page.actualImports.noMappingDesc': 'No mapping template found. A mapping template tells the system how to match your spreadsheet columns to financial fields (account, amount, date).',
    'page.actualImports.mappingFieldsHint': 'Required mapping fields: account code, date/period, amount. Optional: debit/credit, site, cost center, product, material, customer, description, reference.',
    'page.actualImports.createDefaultMapping': 'Create Default Excel Mapping',
    'page.actualImports.mappingCreated': 'Default mapping template created successfully.',
    'page.actualImports.mappingCreateFailed': 'Failed to create mapping template.',

    /* Audit Logs */
    'page.auditLogs.description': 'Read-only compliance logging of all model calculations, scenario saves, and manual ledger adjustments',
    'page.auditLogs.searchFilter': 'Search Description / User ID',
    'page.auditLogs.searchPlaceholder': 'Search by keywords...',
    'page.auditLogs.entityType': 'Entity Type',
    'page.auditLogs.action': 'Action',
    'page.auditLogs.allEntities': 'All Entities',
    'page.auditLogs.allActions': 'All Actions',
    'page.auditLogs.recordsTracked': '{n} Records Tracked',
    'page.auditLogs.refreshLogs': 'Refresh logs',
    'page.auditLogs.emptyTitle': 'No logs retrieved',
    'page.auditLogs.emptyDesc': 'Adjust your search keywords or entity filters.',
    'page.auditLogs.colTimestamp': 'Timestamp',
    'page.auditLogs.colOperator': 'Operator',
    'page.auditLogs.colAction': 'Action',
    'page.auditLogs.colEntityType': 'Entity Type',
    'page.auditLogs.colEntityId': 'Entity ID',
    'page.auditLogs.colIpAddress': 'IP Address',
    'page.auditLogs.viewDiff': 'View Diff',
    'page.auditLogs.modalTitle': 'Audit Log Detail View',
    'page.auditLogs.logRecordId': 'Log Record ID',
    'page.auditLogs.operator': 'Operator',
    'page.auditLogs.ipAddress': 'IP Address',
    'page.auditLogs.timestamp': 'Timestamp',
    'page.auditLogs.userLabel': 'User #{id}',
    'page.auditLogs.system': 'System',
    'page.auditLogs.oldValues': 'Before Change (Old Values)',
    'page.auditLogs.newValues': 'After Change (New Values)',
    'page.auditLogs.noOldValues': 'No attributes recorded (Create operation)',
    'page.auditLogs.noNewValues': 'No attributes recorded (Delete operation)',
    'page.auditLogs.closeDetail': 'Close Detail',
    'page.auditLogs.noCompanyDesc': 'Please select a company from the sidebar before viewing audit logs.',
    'page.auditLogs.fetchFailed': 'Failed to retrieve audit log records.',
    'page.auditLogs.fetching': 'Fetching audit logs history...',
    'page.auditLogs.noCompanyTitle': 'No active company',

    /* Import Modal */
    'component.importModal.title': 'Import {module}',
    'component.importModal.howItWorks': 'How it works',
    'component.importModal.instruction1': 'Download the template below',
    'component.importModal.instruction2': 'Fill in your data following the column headers',
    'component.importModal.instruction3': 'Upload the completed file',
    'component.importModal.instruction4': 'Preview and validate — fix any errors shown',
    'component.importModal.instruction5': 'Click "Import Valid Rows" to commit',
    'component.importModal.downloadTemplate': 'Download Sample Template',
    'component.importModal.uploadFile': 'Upload CSV or Excel file',
    'component.importModal.dragDrop': 'Drag & drop or click to select a .csv or .xlsx file',
    'component.importModal.validatePreview': 'Validate & Preview',
    'component.importModal.validCount': '{n} valid',
    'component.importModal.errorCount': '{n} with errors',
    'component.importModal.clearReUpload': 'Clear & re-upload',
    'component.importModal.status': 'Status',
    'component.importModal.importRows': 'Import {n} Valid Row{s}',
    'component.importModal.previewFailed': 'Preview failed.',
    'component.importModal.importFailed': 'Import failed.',
    'component.importModal.downloadFailed': 'Failed to download template.',
    'component.importModal.noValidRows': 'No valid rows to import.',
    'component.importModal.importSuccess': 'Imported {count} record(s) successfully.',
    'component.importModal.noCommit': 'Import completed, but no records were committed.',
    'component.importModal.rowFail': '{n} row(s) failed.',
    'component.importModal.progressValidating': 'Validating...',
    'component.importModal.progressUploading': 'Uploading...',
    'component.importModal.progressComplete': 'Complete',
    'component.importModal.rowSummary': '{valid} valid, {invalid} invalid, {total} total',
    'component.importModal.downloadErrors': 'Download Error File',
    'component.importModal.downloadSkipped': 'Download Skipped Rows',
    'component.importModal.workbookType': 'Workbook Type',
    'component.importModal.salesAnalysis': 'Sales Analysis',
    'component.importModal.planningCosting': 'Planning & Costing',
    'component.importModal.sheetsFound': '{n} sheet(s) found',
    'component.importModal.autoCreatePlan': 'Auto-create missing data',
    'component.importModal.autoCreateUnits': '{n} unit(s)',
    'component.importModal.autoCreateSites': '{n} site(s)',
    'component.importModal.autoCreateCategories': '{n} category(ies)',
    'component.importModal.autoCreateProducts': '{n} product(s)',
    'component.importModal.autoCreateMaterials': '{n} material(s)',
    'component.importModal.autoCreateCostCenters': '{n} cost center(s)',
    'component.importModal.autoCreateAccounts': '{n} account(s)',
    'component.importModal.sheetResult': '{name}: {imported} rows imported',
    'component.importModal.sheetImported': 'Imported',
    'component.importModal.sheetSkipped': 'Skipped',
    'component.importModal.importingSheet': 'Importing {name}...',
    'component.importModal.importSheetProgress': 'Sheet {current} of {total}',
    'component.importModal.cancelImport': 'Cancel Import',
    'component.importModal.importComplete': 'Import Complete',
    'component.importModal.statSuccess': '{n} rows imported successfully',
    'component.importModal.statFailed': '{n} rows failed',
    'component.importModal.statSkipped': '{n} rows skipped (duplicates)',
    'component.importModal.statTime': 'Time taken: {s}s',
    'component.importModal.close': 'Close',
    'component.importModal.fileName': 'Loaded {name} successfully.',
    'component.importModal.importPartial': 'Partial import completed. {completed} of {total} batches committed.',
    'component.importModal.statCommitFailed': '{n} rows failed to commit',
    'component.importModal.statUnprocessed': '{n} rows unprocessed',
    'component.importModal.statCompletedBatches': '{n} batch(es) completed',
    'component.importModal.retryRemaining': 'Retry remaining {n} row(s)',
    'component.importModal.statValidationFailed': '{n} rows failed validation',

    /* Auth */
    'auth.signInTitle': 'Sign in to your account',
    'auth.signInSubtitle': 'Enter your credentials to access the platform',
    'auth.noAccount': 'Don\'t have an account?',
    'auth.forgotPassword': 'Forgot password?',
    'auth.invalidCredentials': 'Invalid credentials. Please check your Tenant ID, email and password.',

    /* Companies page */
    'page.companies.description': 'Manage companies in your tenant',
    'page.companies.addCompany': 'Add Company',
    'page.companies.selectCompanyCallout': 'Select a company',
    'page.companies.selectCompanyCalloutDesc': 'Click the {action} button next to the company you want to work with.',
    'page.companies.emptyTitle': 'No companies yet',
    'page.companies.emptyDescription': 'Add your first company to get started.',
    'page.companies.loading': 'Loading companies…',
    'page.companies.fiscalYearStart': 'Fiscal Year Start',
    'page.companies.editTitle': 'Edit Company',
    'page.companies.createTitle': 'New Company',
    'page.companies.companyName': 'Company Name',
    'page.companies.fiscalYearMonth': 'Fiscal Year Start (month)',
    'page.companies.createCompany': 'Create Company',
    'page.companies.saveChanges': 'Save Changes',
    'page.companies.deleteConfirmMsg': 'This action cannot be undone. Are you sure you want to delete this company?',
    'page.companies.deletedSuccess': 'Company deleted successfully.',
    'page.companies.deleteFailed': 'Failed to delete company.',
    'page.companies.unexpectedDeleteError': 'An unexpected error occurred while deleting the company.',
    'page.companies.wizardTitle': 'Create New Company',
    'page.companies.wizardDesc': 'Set up your company in a few steps',
    'page.companies.step1Label': 'Company Info',
    'page.companies.step2Label': 'Currency',
    'page.companies.step3Label': 'Fiscal Year',
    'page.companies.step4Label': 'Default Units',
    'page.companies.step5Label': 'Default Accounts',
    'page.companies.step6Label': 'Review & Create',
    'page.companies.industryType': 'Industry Type',
    'page.companies.taxNumber': 'Tax Number',
    'page.companies.defaultUnits': 'Default Units',
    'page.companies.defaultAccounts': 'Default Accounts',
    'page.companies.defaultChartOfAccounts': 'Default Chart of Accounts',
    'page.companies.createDefaultUnits': 'Create default measurement units',
    'page.companies.createDefaultAccounts': 'Create default chart of accounts',
    'page.companies.accountCategories': 'Account Categories',
    'page.companies.preview': 'Preview',
    'page.companies.review': 'Review',

    /* Exchange rates page */
    'page.exchangeRates.description': 'Manage exchange rates for currency conversion and reporting',
    'page.exchangeRates.fromCurrency': 'From Currency',
    'page.exchangeRates.toCurrency': 'To Currency',
    'page.exchangeRates.exchangeRate': 'Exchange Rate',
    'page.exchangeRates.effectiveDate': 'Effective Date',
    'page.exchangeRates.source': 'Source',
    'page.exchangeRates.addRate': 'Add Rate',
    'page.exchangeRates.syncUsd': 'Sync USD Rate (API)',
    'page.exchangeRates.syncSuccess': 'USD rate synced successfully at {rate} EGP.',
    'page.exchangeRates.syncSuccessScenario': 'USD rate synced successfully at {rate} EGP. A simulation scenario has been automatically created!',
    'page.exchangeRates.syncFailed': 'Failed to sync USD rate.',
    'page.exchangeRates.emptyTitle': 'No exchange rates set',
    'page.exchangeRates.emptyDesc': 'Add exchange rates to support multi-currency financial forecasts.',
    'page.exchangeRates.saveChanges': 'Save Changes',

    /* Raw material prices page */
    'page.rawMaterialPrices.description': 'Track purchase prices of raw materials over time',
    'page.rawMaterialPrices.materialName': 'Material Name',
    'page.rawMaterialPrices.price': 'Price',
    'page.rawMaterialPrices.priceDate': 'Price Date',
    'page.rawMaterialPrices.source': 'Source',
    'page.rawMaterialPrices.material': 'Material',
    'page.rawMaterialPrices.selectMaterial': 'Select material...',
    'page.rawMaterialPrices.addPrice': 'Add Price',
    'page.rawMaterialPrices.emptyTitle': 'No raw material prices recorded',
    'page.rawMaterialPrices.emptyDesc': 'Add price records to track raw material cost trends.',
    'page.rawMaterialPrices.saveChanges': 'Save Changes',

    /* Sites page */
    'page.sites.description': 'Manage branches, factories, warehouses, and offices',
    'page.sites.siteName': 'Site Name',
    'page.sites.type': 'Type',
    'page.sites.status': 'Status',
    'page.sites.region': 'Region',
    'page.sites.address': 'Address',
    'page.sites.create': 'Create Site',
    'page.sites.emptyTitle': 'No sites yet',
    'page.sites.emptyDesc': 'Add your first site to get started.',
    'page.sites.saveChanges': 'Save Changes',

    /* Units page */
    'page.units.description': 'Units of measurement used across products and materials',
    'page.units.unitName': 'Unit Name',
    'page.units.symbol': 'Symbol',
    'page.units.create': 'Create Unit',
    'page.units.emptyTitle': 'No units yet',
    'page.units.emptyDesc': 'Add measurement units such as kg, litre, or piece.',
    'page.units.saveChanges': 'Save Changes',

    /* Accounts page */
    'page.accounts.description': 'Chart of accounts for financial planning',
    'page.accounts.accountCode': 'Account Code',
    'page.accounts.accountName': 'Account Name',
    'page.accounts.accountType': 'Account Type',
    'page.accounts.parentId': 'Parent Account ID (optional)',
    'page.accounts.create': 'Create Account',
    'page.accounts.emptyTitle': 'No accounts yet',
    'page.accounts.emptyDesc': 'Set up your chart of accounts to start budgeting.',
    'page.accounts.saveChanges': 'Save Changes',

    /* Cost centers page */
    'page.costCenters.description': 'Organizational cost centers for financial allocation',
    'page.costCenters.siteId': 'Site ID',
    'page.costCenters.siteIdOptional': 'Site ID (optional)',
    'page.costCenters.parentId': 'Parent Cost Center ID (optional)',
    'page.costCenters.create': 'Create Cost Center',
    'page.costCenters.emptyTitle': 'No cost centers yet',
    'page.costCenters.emptyDesc': 'Add cost centers to allocate budgets and expenses.',
    'page.costCenters.saveChanges': 'Save Changes',

    /* Product categories page */
    'page.productCategories.description': 'Hierarchical product categorization',
    'page.productCategories.categoryName': 'Category Name',
    'page.productCategories.parentId': 'Parent Category ID (optional)',
    'page.productCategories.create': 'Create Category',
    'page.productCategories.emptyTitle': 'No categories yet',
    'page.productCategories.emptyDesc': 'Add categories to organize your products.',
    'page.productCategories.saveChanges': 'Save Changes',

    /* Suppliers page */
    'page.suppliers.description': 'Manage your material and service suppliers',
    'page.suppliers.supplierCode': 'Supplier Code',
    'page.suppliers.supplierName': 'Supplier Name',
    'page.suppliers.contactEmail': 'Contact Email',
    'page.suppliers.contactPhone': 'Contact Phone',
    'page.suppliers.create': 'Create Supplier',
    'page.suppliers.emptyTitle': 'No suppliers yet',
    'page.suppliers.emptyDesc': 'Add suppliers to link to your materials and purchase orders.',
    'page.suppliers.saveChanges': 'Save Changes',

    /* Production Planning */
    'page.productionPlanning.description': 'Plan production by exploding sales plan lines into BOM requirements.',
    'page.productionPlanning.lockedTitle': 'Production Planning Locked',
    'page.productionPlanning.lockedDescription': 'Production planning & BOM explosion is available on the Business and Enterprise tiers.',
    'page.productionPlanning.salesPlanLines': 'Sales Plan Lines',
    'page.productionPlanning.addProduct': 'Add Product',
    'page.productionPlanning.product': 'Product',
    'page.productionPlanning.quantity': 'Quantity',
    'page.productionPlanning.selectProduct': 'Select product…',
    'page.productionPlanning.removeLine': 'Remove line',
    'page.productionPlanning.runBomExplosion': 'Run BOM Explosion',
    'page.productionPlanning.explosionResults': 'Explosion Results',
    'page.productionPlanning.saveAsPlan': 'Save as Production Plan',
    'page.productionPlanning.grandTotal': 'Grand Total',
    'page.productionPlanning.allProductionCosts': 'All production costs',
    'page.productionPlanning.materialCost': 'Material Cost',
    'page.productionPlanning.laborCost': 'Labor Cost',
    'page.productionPlanning.overheadCost': 'Overhead Cost',
    'page.productionPlanning.totalWastage': 'Total Wastage',
    'page.productionPlanning.materialWastage': 'Material + recipe wastage',
    'page.productionPlanning.totalQty': 'Total Qty',
    'page.productionPlanning.unitsPlanned': 'Units planned',
    'page.productionPlanning.capacityUtilization': 'Capacity Utilization',
    'page.productionPlanning.capacityThreshold': 'Based on 50,000 unit capacity threshold',
    'page.productionPlanning.productsTab': 'Products',
    'page.productionPlanning.materialsTab': 'Materials',
    'page.productionPlanning.noProductsMatch': 'No products matched active BOM recipes.',
    'page.productionPlanning.noMaterialsFound': 'No material requirements found.',
    'page.productionPlanning.totalCost': 'Total Cost',
    'page.productionPlanning.wastageCost': 'Wastage Cost',
    'page.productionPlanning.material': 'Material',
    'page.productionPlanning.requiredQty': 'Required Qty',
    'page.productionPlanning.wastageQty': 'Wastage Qty',
    'page.productionPlanning.unitPrice': 'Unit Price',
    'page.productionPlanning.totals': 'Totals',
    'page.productionPlanning.savePlanModalTitle': 'Save Production Plan',
    'page.productionPlanning.targetFactorySite': 'Target Factory/Site',
    'page.productionPlanning.selectSite': 'Select Site…',
    'page.productionPlanning.fiscalYear': 'Fiscal Year',
    'page.productionPlanning.targetMonth': 'Target Month',
    'page.productionPlanning.sku': 'SKU',
    'page.productionPlanning.version': 'Version',
    'page.productionPlanning.qty': 'Qty',

    /* Headcount Plans */
    'page.headcount.title': 'Headcount Planning',
    'page.headcount.description': 'Forecast workforce levels and plan headcount across departments.',
    'page.headcount.selectBudgetCycle': 'Select Budget Cycle…',
    'page.headcount.addPosition': 'Add Position',
    'page.headcount.totalPositions': 'Total Positions',
    'page.headcount.totalWorkforceCost': 'Total Workforce Cost',
    'page.headcount.departmentsConfigured': 'Departments Configured',
    'page.headcount.workforceBudgetTable': 'Workforce Budget Table',
    'page.headcount.costByDepartment': 'Cost by Department',
    'page.headcount.monthlyDistribution': 'Monthly Distribution',
    'page.headcount.month': 'Month',
    'page.headcount.noCycleSelected': 'No cycle selected',
    'page.headcount.noCycleSelectedDesc': 'Select a budget cycle from the top menu to view headcount plans.',
    'page.headcount.editPosition': 'Edit Workforce Position',
    'page.headcount.addNewPosition': 'Add New Workforce Position',
    'page.headcount.jobTitle': 'Job Title',
    'page.headcount.department': 'Department',
    'page.headcount.employmentType': 'Employment Type',
    'page.headcount.planningMonth': 'Planning Month (1-12)',
    'page.headcount.headcount': 'Headcount',
    'page.headcount.monthlyBasicSalary': 'Monthly Basic Salary',
    'page.headcount.monthlyAllowances': 'Monthly Allowances',
    'page.headcount.socialInsurance': 'Social Insurance Cost',
    'page.headcount.siteOptional': 'Site (Optional)',
    'page.headcount.costCenterOptional': 'Cost Center (Optional)',
    'page.headcount.none': 'None',
    'page.headcount.positionUpdated': 'Position updated successfully.',
    'page.headcount.positionAdded': 'Position added successfully.',
    'page.headcount.positionDeleted': 'Position deleted successfully.',
    'page.headcount.type': 'Type',
    'page.headcount.count': 'Count',
    'page.headcount.basic': 'Basic',
    'page.headcount.totalCost': 'Total Cost (EGP)',
    'page.headcount.deleteConfirmMsg': 'Are you sure you want to delete this position?',
    'page.headcount.allSites': 'All Sites',

    /* Inventory */
    'page.inventory.description': 'Monitor inventory balances, coverage, and slow-moving stock.',
    'page.inventory.recordSnapshot': 'Record Snapshot',
    'page.inventory.totalItemsInStock': 'Total Items in Stock',
    'page.inventory.avgStockCoverage': 'Avg. Stock Coverage',
    'page.inventory.lowStockAlerts': 'Low Stock Alerts (<15 days)',
    'page.inventory.coverageAnalysis': 'Coverage Analysis',
    'page.inventory.slowMovingWarning': 'Slow-Moving Warning',
    'page.inventory.snapshotsLog': 'Snapshots Log',
    'page.inventory.noCoverageData': 'No coverage data',
    'page.inventory.noCoverageDataDesc': 'Coverage analysis will appear here after recording snapshots.',
    'page.inventory.noSlowMoving': 'No slow-moving items',
    'page.inventory.noSlowMovingDesc': 'No slow-moving inventory items detected.',
    'page.inventory.noSnapshots': 'No snapshots recorded',
    'page.inventory.noSnapshotsDesc': 'Record your first inventory snapshot to start tracking.',
    'page.inventory.siteWarehouse': 'Site / Warehouse',
    'page.inventory.itemName': 'Item Name',
    'page.inventory.skuCode': 'SKU/Code',
    'page.inventory.type': 'Type',
    'page.inventory.qtyOnHand': 'Qty On Hand',
    'page.inventory.value': 'Value (EGP)',
    'page.inventory.avgDailyOutflow': 'Avg Daily Outflow',
    'page.inventory.coverageDays': 'Coverage (Days)',
    'page.inventory.riskLevel': 'Risk Level',
    'page.inventory.date': 'Date',
    'page.inventory.siteCol': 'Site',
    'page.inventory.product': 'Product',
    'page.inventory.material': 'Material',
    'page.inventory.qtyRecorded': 'Qty Recorded',
    'page.inventory.valuation': 'Valuation (EGP)',
    'page.inventory.critical': 'Critical (180d+)',
    'page.inventory.warning': 'Warning (90d+)',
    'page.inventory.warehouseSite': 'Warehouse / Site',
    'page.inventory.itemType': 'Item Type',
    'page.inventory.finishedGoodProduct': 'Finished Good / Product',
    'page.inventory.rawMaterialIngredient': 'Raw Material / Ingredient',
    'page.inventory.snapshotDate': 'Snapshot Date',
    'page.inventory.totalValuation': 'Total Valuation (EGP)',
    'page.inventory.record': 'Record',
    'page.inventory.snapshotRecorded': 'Snapshot recorded successfully.',
    'page.inventory.snapshotFailed': 'Failed to record snapshot.',
    'page.inventory.365plusDays': '365+ Days',
    'page.inventory.nDays': '{days} Days',
    'page.inventory.nItems': '{count} Items',

    /* Promotions */
    'page.promotions.description': 'Plan, track, and analyze retail promotions.',
    'page.promotions.newPromotion': 'New Promotion',
    'page.promotions.search': 'Search promotions…',
    'page.promotions.noPromotions': 'No promotions yet',
    'page.promotions.noPromotionsDesc': 'Create your first promotion to start tracking revenue impact.',
    'page.promotions.name': 'Name',
    'page.promotions.discount': 'Discount',
    'page.promotions.period': 'Period',
    'page.promotions.budget': 'Budget',
    'page.promotions.revenueImpact': 'Revenue Impact',
    'page.promotions.roi': 'ROI',
    'page.promotions.status': 'Status',
    'page.promotions.active': 'Active',
    'page.promotions.inactive': 'Inactive',
    'page.promotions.editPromotion': 'Edit Promotion',
    'page.promotions.discountPct': 'Discount %',
    'page.promotions.discountAmount': 'Discount Amount (EGP)',
    'page.promotions.startDate': 'Start Date',
    'page.promotions.endDate': 'End Date',
    'page.promotions.actualCost': 'Actual Cost',
    'page.promotions.incrementalRevenue': 'Incremental Revenue',
    'page.promotions.product': 'Product',
    'page.promotions.allProducts': 'All Products',
    'page.promotions.deleteConfirmMsg': 'Are you sure you want to delete "{name}"?',
    'page.promotions.promotionUpdated': 'Promotion updated successfully.',
    'page.promotions.promotionCreated': 'Promotion created successfully.',
    'page.promotions.promotionDeleted': 'Promotion deleted successfully.',
    'page.promotions.promotionDeleteFailed': 'Failed to delete promotion.',

    /* BOM Recipes */
    'page.bomRecipes.description': 'Manage bill of materials recipes for your products.',
    'page.bomRecipes.emptyDescription': 'Create BOM recipes to define the materials and quantities needed for production.',
    'page.bomRecipes.emptyTitle': 'No BOM recipes yet',
    'page.bomRecipes.lockedDescription': 'BOM Recipe management is available on the Business and Enterprise tiers.',
    'page.bomRecipes.lockedTitle': 'BOM Recipes Locked',

    /* Customers */
    'page.customers.description': 'Manage your customer list and profiles.',
    'page.customers.emptyDescription': 'Add your first customer to get started.',
    'page.customers.emptyTitle': 'No customers yet',

    /* Integrations */
    'page.integrations.title': 'Integrations',
    'page.integrations.description': 'Connect external systems and manage data mappings.',
    'page.integrations.connectionsHeader': 'Connections',
    'page.integrations.mappingsHeader': 'Mappings',
    'page.integrations.connectionsDescription': 'Configure connections to external systems for data synchronization.',
    'page.integrations.mappingsDescription': 'Define how data fields map between external systems and idiibi FPA.',
    'page.integrations.addConnection': 'Add Connection',
    'page.integrations.addMapping': 'Add Mapping',
    'page.integrations.selectConnection': 'Select connection...',
    'page.integrations.selectMapping': 'Select mapping...',
    'page.integrations.mappingName': 'Mapping Name',
    'page.integrations.sourceSystem': 'Source System',
    'page.integrations.dataType': 'Data Type',
    'page.integrations.isDefault': 'Is Default',
    'page.integrations.status': 'Status',
    'page.integrations.connectionAdapter': 'Connection Adapter',
    'page.integrations.testConnection': 'Test Connection',
    'page.integrations.connectionSuccessful': 'Connection test successful.',
    'page.integrations.connectionFailed': 'Connection test failed.',
    'page.integrations.importMappingTemplate': 'Import Mapping Template',
    'page.integrations.manualDataSync': 'Manual Data Sync',
    'page.integrations.triggerManualSync': 'Trigger Manual Sync',
    'page.integrations.triggerSynchronization': 'Trigger Synchronization',
    'page.integrations.syncDescription': 'Synchronize data between the external system and idiibi FPA.',
    'page.integrations.syncPeriodFrom': 'Sync Period From',
    'page.integrations.syncPeriodTo': 'Sync Period To',
    'page.integrations.recordsSynced': 'Records Synced',
    'page.integrations.syncCompleted': 'Sync completed successfully.',
    'page.integrations.syncFailed': 'Sync failed.',
    'page.integrations.lockedTitle': 'Integrations Locked',
    'page.integrations.lockedDescription': 'Data integration features are available on the Business and Enterprise tiers.',
    'page.integrations.noConnectionsTitle': 'No connections yet',
    'page.integrations.noConnectionsDescription': 'Add a connection to an external system to start syncing data.',
    'page.integrations.noMappingsTitle': 'No mappings yet',
    'page.integrations.noMappingsDescription': 'Add a mapping to define how external data is translated into idiibi FPA.',
    'page.integrations.loadingConnections': 'Loading connections...',
    'page.integrations.loadingMappings': 'Loading mappings...',

    /* KPI Targets */
    'page.kpiTargets.description': 'Define and track key performance indicator targets.',
    'page.kpiTargets.emptyDescription': 'Create KPI targets to monitor your business performance.',
    'page.kpiTargets.emptyTitle': 'No KPI targets yet',

    /* Materials */
    'page.materials.description': 'Manage raw materials and ingredients used in production.',
    'page.materials.emptyDescription': 'Add your first material to get started.',
    'page.materials.emptyTitle': 'No materials yet',

    /* Notification Rules */
    'page.notificationRules.ruleName': 'Rule Name',
    'page.notificationRules.triggerType': 'Trigger Type',
    'page.notificationRules.threshold': 'Threshold',
    'page.notificationRules.targetAccount': 'Target Account',
    'page.notificationRules.channel': 'Channels',
    'page.notificationRules.site': 'Site',
    'page.notificationRules.status': 'Status',
    'page.notificationRules.triggerEvent': 'Trigger Event',
    'page.notificationRules.thresholdPct': 'Threshold Percentage (%)',
    'page.notificationRules.thresholdAmount': 'Threshold Amount',
    'page.notificationRules.thresholdValue': 'Threshold Value',
    'page.notificationRules.accountScope': 'Account Scope (Optional)',
    'page.notificationRules.siteScope': 'Site Scope (Optional)',
    'page.notificationRules.targetGlAccount': 'Target GL Account (Optional)',
    'page.notificationRules.targetSite': 'Target Site (Optional)',
    'page.notificationRules.notifyRoles': 'Notify Roles (comma separated)',
    'page.notificationRules.notificationChannels': 'Notification Channels',
    'page.notificationRules.ruleActive': 'Rule is active',
    'page.notificationRules.createRule': 'Create Rule',
    'page.notificationRules.createTitle': 'Create Alert Rule',
    'page.notificationRules.editTitle': 'Edit Alert Rule',
    'page.notificationRules.ruleNamePlaceholder': 'e.g. Variance Alert > 10%',
    'page.notificationRules.thresholdPlaceholder': 'e.g. 10.0 for 10%',
    'page.notificationRules.notifyRolesPlaceholder': 'admin, finance',
    'page.notificationRules.channelsPlaceholder': 'system, email',
    'page.notificationRules.triggerVariancePct': 'Variance Percentage Threshold',
    'page.notificationRules.triggerVarianceAmount': 'Variance Absolute Amount Threshold',
    'page.notificationRules.triggerKpiBreach': 'KPI Target Breach',
    'page.notificationRules.triggerBudgetApproval': 'Budget Approval Required',
    'page.notificationRules.triggerForecastApproval': 'Forecast Approval Required',
    'page.notificationRules.triggerImportFailed': 'Data Import Failed',
    'page.notificationRules.changeable': 'Changeable',
    'page.notificationRules.description': 'Configure rules for automated alerts and notifications.',
    'page.notificationRules.emptyDescription': 'Create notification rules to receive alerts on key events.',
    'page.notificationRules.emptyTitle': 'No notification rules yet',

    /* Product Categories */
    'page.productCategories.emptyDescription': 'Add categories to organize your products.',

    /* Products */
    'page.products.description': 'Manage your product catalog and pricing.',
    'page.products.emptyDescription': 'Add your first product to get started.',
    'page.products.emptyTitle': 'No products yet',

    /* Suppliers */
    'page.suppliers.emptyDescription': 'Add suppliers to link to your materials and purchase orders.',

    /* Users */
    'page.users.description': 'Manage system users and their roles.',
    'page.users.emptyDescription': 'Invite your first user to collaborate.',
    'page.users.emptyTitle': 'No users yet',

    /* Variance */
    'page.variance.description': 'Analyze variances between budget, forecast, and actuals.',
    'page.variance.budgetVsActual': 'Budget vs Actual',
    'page.variance.budgetVsForecast': 'Budget vs Forecast',
    'page.variance.actualVsForecast': 'Actual vs Forecast',
    'page.variance.threeWay': 'Three-Way Variance',
    'page.variance.filterAnalysis': 'Filter Analysis',
    'page.variance.fiscalYear': 'Fiscal Year',
    'page.variance.periodMonth': 'Period / Month',
    'page.variance.account': 'Account',
    'page.variance.site': 'Site',
    'page.variance.product': 'Product',
    'page.variance.customer': 'Customer',
    'page.variance.allMonths': 'All Months',
    'page.variance.allAccounts': 'All Accounts',
    'page.variance.allSites': 'All Sites',
    'page.variance.allProducts': 'All Products',
    'page.variance.allCustomers': 'All Customers',
    'page.variance.search': 'Search',
    'page.variance.refresh': 'Refresh',
    'page.variance.period': 'Period',
    'page.variance.productCustomer': 'Product / Customer',
    'page.variance.budget': 'Budget',
    'page.variance.actual': 'Actual',
    'page.variance.forecast': 'Forecast',
    'page.variance.actVsBud': 'Act vs Bud',
    'page.variance.forVsBud': 'For vs Bud',
    'page.variance.forVsAct': 'For vs Act',
    'page.variance.noData': 'No data available',
    'page.variance.noDataDesc': 'Select filters and refresh to load variance data.',
    'page.variance.varianceActBud': 'Variance (Act vs Bud)',
    'page.variance.varianceForBud': 'Variance (For vs Bud)',
    'page.variance.varianceForAct': 'Variance (For vs Act)',
    'common.role': 'Role',
    'common.selectRole': 'Select role...',
    'page.bomRecipes.addLine': 'Add Line',
    'page.bomRecipes.bomLinesSection': 'BOM Lines',
    'page.bomRecipes.createRecipe': 'Create Recipe',
    'page.bomRecipes.itemsUnit': 'items',
    'page.bomRecipes.laborCost': 'Labor Cost',
    'page.bomRecipes.linePrefix': 'BOM Line',
    'page.bomRecipes.linesHeader': 'Lines',
    'page.bomRecipes.loadMetaError': 'Failed to load products and materials list.',
    'page.bomRecipes.material': 'Material',
    'page.bomRecipes.noLinesError': 'BOM requires at least one material line.',
    'page.bomRecipes.noLinesText': 'No lines yet. Click "Add Line" to add materials.',
    'page.bomRecipes.noMaterialError': 'Missing a material selection.',
    'page.bomRecipes.noProductError': 'Please select a target product.',
    'page.bomRecipes.outputQty': 'Output Qty',
    'page.bomRecipes.overheadCost': 'Overhead Cost',
    'page.bomRecipes.product': 'Product',
    'page.bomRecipes.qtyError': 'Quantity must be greater than 0.',
    'page.bomRecipes.qtyPerOutput': 'Qty/Output',
    'page.bomRecipes.removeLine': 'Remove Line',
    'page.bomRecipes.selectMaterial': 'Select material...',
    'page.bomRecipes.selectProduct': 'Select a product...',
    'page.bomRecipes.unitCost': 'Unit Cost',
    'page.bomRecipes.version': 'Version',
    'page.bomRecipes.wastagePct': 'Wastage %',
    'page.customers.contactEmail': 'Contact Email',
    'page.customers.contactPhone': 'Contact Phone',
    'page.customers.createCustomer': 'Create Customer',
    'page.customers.customerCode': 'Customer Code',
    'page.customers.customerName': 'Customer Name',
    'page.kpiTargets.kpiName': 'KPI Name',
    'page.materials.createMaterial': 'Create Material',
    'page.materials.materialCode': 'Material Code',
    'page.materials.materialName': 'Material Name',
    'page.materials.purchasePrice': 'Purchase Price',
    'page.materials.safetyStock': 'Safety Stock',
    'page.materials.supplierId': 'Supplier ID',
    'page.materials.unitId': 'Unit ID',
    'page.productCategories.createCategory': 'Create Category',
    'page.productCategories.parentIdOptional': 'Parent Category ID (optional)',
    'page.productCategories.parentIdPlaceholder': 'Leave blank for root',
    'page.products.categoryId': 'Category ID',
    'page.products.createProduct': 'Create Product',
    'page.products.productName': 'Product Name',
    'page.products.salePrice': 'Sale Price',
    'page.products.sku': 'SKU',
    'page.products.standardCost': 'Std. Cost',
    'page.products.unitId': 'Unit ID',
    'page.suppliers.createSupplier': 'Create Supplier',
    'page.users.createUser': 'Create User',
    'page.users.lastLogin': 'Last Login',
    'page.users.namePlaceholder': 'Full name',
    'page.users.passwordPlaceholder': 'Min. 8 characters',
    'common.approve': 'Approve',
    'common.approved': 'Approved',
    'common.cancelled': 'Cancelled',
    'common.completed': 'Completed',
    'common.draft': 'Draft',
    'common.login': 'Login',
    'common.logout': 'Logout',
    'common.pending': 'Pending',
    'common.permission': 'Permission',
    'common.reject': 'Reject',
    'common.rejected': 'Rejected',
    'common.submit': 'Submit',
    'common.submitted': 'Submitted',
    'kpiCategory.financial': 'Financial',
    'kpiCategory.hr': 'HR',
    'kpiCategory.operational': 'Operational',
    'kpiCategory.production': 'Production',
    'kpiCategory.sales': 'Sales',
    'page.kpiTargets.annual': 'Annual target if empty',
    'page.kpiTargets.category': 'Category',
    'page.kpiTargets.createTarget': 'Create Target',
    'page.kpiTargets.fiscalYear': 'Fiscal Year',
    'page.kpiTargets.monthOptional': 'Month (1-12, Optional)',
    'page.kpiTargets.siteScope': 'Site Scope',
    'page.kpiTargets.targetValue': 'Target Value',
    'page.kpiTargets.unit': 'Measurement Unit',

    /* ── Error messages ──────────────────────────────────────────────────── */
    'error.dashboardLoadFailed': 'Failed to load dashboard data. Please try again.',
    'error.networkError': 'Network error. Please check your connection and try again.',
    'error.sessionExpired': 'Session expired. Please log in again.',
    'error.requestFailed': 'Request failed. Please check your data and try again.',
    'error.operationFailed': 'Operation failed.',
    'error.unexpectedError': 'An unexpected error occurred.',
    'error.loadFailed': 'Failed to load data.',
    'error.saveFailed': 'Failed to save.',
    'error.notFound': 'Not found.',
    'error.serverError': 'Server error. Please try again later.',
    'error.markReadFailed': 'Failed to mark notification as read.',
    'error.deleteFailed': 'Failed to delete.',
    'error.fetchFailed': 'Failed to retrieve data.',
    'error.notificationsFetchFailed': 'Failed to retrieve notifications.',
    'error.rulesFetchFailed': 'Failed to retrieve notification rules.',
    'error.ruleSaveFailed': 'Failed to save alert rule.',
    'error.ruleDeleteFailed': 'Failed to delete notification rule.',
    /* ── Notification translations ───────────────────────────────────────── */
    'notification.budgetThresholdExceeded': 'Budget Threshold Exceeded',
    'notification.spendingAlert': 'Spending Alert',
    'notification.approvalRequired': 'Approval Required',
    'notification.newReportAvailable': 'New Report Available',
    'notification.budgetThresholdBody': 'A budget threshold has been exceeded.',
    'notification.spendingBody': 'Unusual spending detected.',
    'notification.approvalBody': 'Your approval is needed.',
    'notification.newReportBody': 'A new report is ready.',
    'notification.usdRateIncrease': 'USD Rate Increase Alert',
    'notification.scenarioTriggered': 'Scenario Triggered',

    /* ── Auth keys ──────────────────────────────────────────────────────── */
    'auth.apiNotFound': 'API not found.',
    'auth.connectionFailed': 'Connection failed.',
    'auth.protectedBy': 'Protected by authentication.',

    /* ── Production Planning keys ───────────────────────────────────────── */
    'page.productionPlanning.savedSuccess': 'Production plan saved successfully.',
    'page.productionPlanning.saveFailed': 'Failed to save production plan.',
    'page.productionPlanning.loadProductsFailed': 'Failed to load products.',
    'page.productionPlanning.quantityGreaterThanZero': 'Quantity must be greater than zero.',
    'page.productionPlanning.bomExplosionComplete': 'BOM explosion completed successfully.',
    'page.productionPlanning.bomExplosionFailed': 'BOM explosion failed.',

    /* ── Integrations keys ──────────────────────────────────────────────── */
    'page.integrations.fetchConnectionsFailed': 'Failed to fetch connections.',
    'page.integrations.fetchMappingsFailed': 'Failed to fetch import mappings.',
    'page.integrations.oauthSuccess': 'OAuth connection successful.',
    'page.integrations.testSucceeded': 'Connection test succeeded.',
    'page.integrations.testFailed': 'Connection test failed.',
    'page.integrations.testRequestFailed': 'Test request failed.',
    'page.integrations.connectionDeleted': 'Connection deleted successfully.',
    'page.integrations.deleteConnectionFailed': 'Failed to delete connection.',
    'page.integrations.mappingDeleted': 'Mapping deleted successfully.',
    'page.integrations.deleteMappingFailed': 'Failed to delete mapping.',
    'page.integrations.syncComplete': 'Sync completed successfully.',
    'page.integrations.syncFailedManual': 'Sync failed. Please try again manually.',
    'page.integrations.mappingNotFound': 'Mapping not found.',
    'page.integrations.previewSuccess': 'Preview generated successfully.',
    'page.integrations.previewFailed': 'Preview generation failed.',
    'page.integrations.connectionUpdated': 'Connection updated successfully.',
    'page.integrations.connectionCreated': 'Connection created successfully.',
    'page.integrations.saveConnectionFailed': 'Failed to save connection.',
    'page.integrations.mappingUpdated': 'Mapping updated successfully.',
    'page.integrations.mappingCreated': 'Mapping created successfully.',
    'page.integrations.saveMappingFailed': 'Failed to save mapping.',
    'page.integrations.fieldRequired': 'This field is required.',

    /* ── Forecasts keys ─────────────────────────────────────────────────── */
    'page.forecasts.fetchFailed': 'Failed to fetch forecasts.',
    'page.forecasts.detailsFailed': 'Failed to fetch forecast details.',
    'page.forecasts.statusUpdateFailed': 'Failed to update forecast status.',
    'page.forecasts.generateLinesFailed': 'Failed to generate forecast lines.',
    'page.forecasts.deleteFailed': 'Failed to delete forecast.',
    'page.forecasts.updatedSuccess': 'Forecast updated successfully.',
    'page.forecasts.createdSuccess': 'Forecast created successfully.',
    'page.forecasts.saveFailed': 'Failed to save forecast.',

    /* ── Budgets keys ───────────────────────────────────────────────────── */
    'page.budgets.fetchFailed': 'Failed to fetch budgets.',
    'page.budgets.detailsFailed': 'Failed to fetch budget details.',
    'page.budgets.statusUpdateFailed': 'Failed to update budget status.',
    'page.budgets.deleteFailed': 'Failed to delete budget.',
    'page.budgets.saveFailed': 'Failed to save budget.',

    /* ── Reports keys ───────────────────────────────────────────────────── */
    'page.reports.fetchFailed': 'Failed to fetch reports.',
    'page.reports.exportFailed': 'Failed to export report.',

    /* ── Settings keys ──────────────────────────────────────────────────── */
    'page.settings.loadCompanyFailed': 'Failed to load company details.',
    'page.settings.saveCompanyFailed': 'Failed to save company profile.',

    /* ── Variance keys ──────────────────────────────────────────────────── */
    'page.variance.fetchFailed': 'Failed to fetch variance data.',

    /* ── Approvals keys ─────────────────────────────────────────────────── */
    'page.approvals.loadFailed': 'Failed to load approvals.',

    /* ── Promotions keys ────────────────────────────────────────────────── */
    'page.promotions.loadFailed': 'Failed to load promotions.',

    /* ── Scenarios keys ─────────────────────────────────────────────────── */
    'page.scenarios.fetchFailed': 'Failed to fetch scenarios.',

    /* ── Headcount Plans keys ───────────────────────────────────────────── */
    'page.headcountPlans.fetchFailed': 'Failed to fetch headcount plans.',

    /* ── Inventory keys ─────────────────────────────────────────────────── */
    'page.inventory.fetchFailed': 'Failed to fetch inventory data.',

    /* ── Backend error code translations ─────────────────────────────────── */
    'backend.ORACLE_TABLE_NOT_FOUND': 'Oracle table or view not found. Please check your import mapping.',
    'backend.ORACLE_INVALID_COLUMN': 'Invalid Oracle column name.',
    'backend.ORACLE_INVALID_CREDENTIALS': 'Invalid Oracle username or password.',
    'backend.ORACLE_CONNECTION_FAILED': 'Could not connect to Oracle host/port/service.',
    'backend.ORACLE_CLIENT_NOT_CONFIGURED': 'Oracle client is not configured on this server.',
    'backend.ORACLE_UNKNOWN': 'An Oracle error occurred.',
    'backend.MAPPING_VALIDATION_FAILED': 'Mapping validation failed.',
    'backend.MAPPING_NOT_FOUND': 'Mapping template not found.',
    'backend.SYNC_FAILED': 'Data synchronization failed.',
    'backend.SYNC_NO_ROWS': 'No rows retrieved to execute synchronization.',
    'backend.PREVIEW_FAILED': 'Preview generation failed.',
    'backend.PREVIEW_INVALID_TABLE': 'Invalid table name format.',
    'backend.PREVIEW_INVALID_COLUMN': 'Invalid column name.',
    'backend.CONNECTION_NOT_FOUND': 'Connection not found.',
    'backend.CONNECTION_TEST_FAILED': 'Connection test failed.',
    'backend.AI_UNAVAILABLE': 'AI suggestions unavailable. Please configure GEMINI_API_KEY.',
    'backend.AI_INVALID_RESPONSE': 'AI returned invalid response. Please try again.',
    'backend.AI_GENERATION_FAILED': 'Failed to generate AI suggestions. Please try again later.',
    'backend.AI_PROVIDER_OVERLOADED': 'AI service is busy right now. Please try again in a few minutes.',
    'backend.AUTH_INVALID_CREDENTIALS': 'Invalid credentials. Please try again.',
    'backend.AUTH_USER_INACTIVE': 'User account is inactive.',
    'backend.AUTH_TOKEN_EXPIRED': 'Session expired. Please log in again.',
    'backend.AUTH_TENANT_REQUIRED': 'Tenant ID is required.',
    'backend.AUTH_TENANT_INVALID': 'Invalid Tenant ID.',
    'backend.NOT_FOUND': 'Resource not found.',
    'backend.VALIDATION_FAILED': 'Validation failed.',
    'backend.COMPANY_NOT_FOUND': 'Company not found.',
    'backend.CONCURRENCY_CONFLICT': 'This record was modified by another user. Please refresh and try again.',
    'backend.DEFAULT': 'An error occurred. Please try again.',
    /* Enterprise Import */
    'import.enterprise.title': 'Import Data',
    'import.enterprise.subtitle': 'Upload a CSV or Excel file to import data into the system',
    'import.enterprise.selectModule': 'Select Module',
    'import.enterprise.chooseFile': 'Choose File',
    'import.enterprise.dragDrop': 'Drag and drop your file here',
    'import.enterprise.orClick': 'or click to browse',
    'import.enterprise.supportedFormats': 'Supported formats: CSV, XLSX, XLS',
    'import.enterprise.maxSize': 'Maximum file size: 10MB',
    'import.enterprise.uploadAndValidate': 'Upload & Validate',
    'import.enterprise.cancel': 'Cancel',
    'import.enterprise.validating': 'Validating...',
    'import.enterprise.preview': 'Preview',
    'import.enterprise.validRows': 'Valid Rows',
    'import.enterprise.errorRows': 'Error Rows',
    'import.enterprise.commit': 'Commit Import',
    'import.enterprise.committing': 'Committing...',
    'import.enterprise.done': 'Import Complete',
    'import.enterprise.history': 'Import History',
    'import.enterprise.noHistory': 'No import history yet',
    'import.enterprise.status': 'Status',
    'import.enterprise.rowsInserted': 'Rows Inserted',
    'import.enterprise.rowsUpdated': 'Rows Updated',
    'import.enterprise.rowsFailed': 'Rows Failed',
    'import.enterprise.timestamp': 'Timestamp',
    'import.enterprise.module': 'Module',
    'import.enterprise.fileName': 'File Name',
    'import.enterprise.close': 'Close',

    /* Support Center */
    'nav.supportCenter': 'Support Center',
    'nav.helpAndSupport': 'Help & Support',
    'nav.contactUs': 'Contact Us',
    'nav.releases': 'Releases & Changelog',
    'nav.documentation': 'Documentation',
    'common.openSidebar': 'Open sidebar',
    'common.reloadLatestData': 'Reload Latest Data',
    'page.contactUs.title': 'Contact Us',
    'page.contactUs.description': 'We are here to help. Reach out to our team for support, sales inquiries, or general questions.',
    'page.contactUs.supportInfo': 'Support Information',
    'page.contactUs.businessHours': 'Business Hours',
    'page.contactUs.businessHoursWeekdays': 'Sunday - Thursday: 9:00 AM - 6:00 PM',
    'page.contactUs.businessHoursWeekend': 'Friday - Saturday: Closed',
    'page.contactUs.faq': 'Frequently Asked Questions',
    'page.contactUs.faqQuestion1': 'How do I import my Excel data?',
    'page.contactUs.faqAnswer1': 'Go to Excel Integration, download the template, fill in your data, and upload. The system will validate and import automatically.',
    'page.contactUs.faqQuestion2': 'Can I customize the dashboard?',
    'page.contactUs.faqAnswer2': 'Yes! You can filter by fiscal year, period, and use the various chart widgets to view data that matters to you.',
    'page.contactUs.faqQuestion3': 'How do I add new users?',
    'page.contactUs.faqAnswer3': 'Navigate to System Control > Users and click the Add button. You can assign roles and permissions to new users.',
    'page.contactUs.faqQuestion4': 'Is my data secure?',
    'page.contactUs.faqAnswer4': 'Yes. All data is encrypted in transit and at rest. We use enterprise-grade security with role-based access control.',
    'page.contactUs.faqQuestion5': 'How do I create a budget?',
    'page.contactUs.faqAnswer5': 'Go to Budgets, create a new budget cycle, then import budget lines via Excel or enter them manually.',
    'page.contactUs.faqQuestion6': 'How do I generate reports?',
    'page.contactUs.faqAnswer6': 'Go to Reports, select the report type (P&L, Balance Sheet, Cash Flow, etc.), set the fiscal year and filters, then export.',
    'page.contactUs.faqQuestion7': 'Is my data safe?',
    'page.contactUs.faqAnswer7': 'Yes. All data is stored locally on your desktop installation. No data is sent to external servers unless you configure AI suggestions.',
    'page.contactUs.responseTime': 'We typically respond within 24 business hours',
    'page.contactUs.localDesktopNotice': 'This is a local desktop installation. For immediate assistance, contact us via WhatsApp or email.',
    'page.contactUs.technicalSupport': 'Technical Support',
    'page.contactUs.salesInquiry': 'Sales Inquiry',
    'page.contactUs.generalInquiry': 'General Inquiry',
    'page.contactUs.contactInformation': 'Contact Information',
    'page.contactUs.website': 'Website',
    'page.contactUs.email': 'Email',
    'page.contactUs.whatsapp': 'WhatsApp',
    'page.contactUs.visitWebsite': 'Visit Website',
    'page.contactUs.sendEmail': 'Send Email',
    'page.contactUs.chatOnWhatsApp': 'Chat on WhatsApp',
    'page.contactUs.copyToClipboard': 'Copy',
    'page.contactUs.copied': 'Copied!',
    'page.contactUs.openINGmail': 'Open in Gmail',
    'page.contactUs.contactForm': 'Contact Form',
    'page.contactUs.fullName': 'Full Name',
    'page.contactUs.fullNamePlaceholder': 'Enter your full name',
    'page.contactUs.emailAddress': 'Email Address',
    'page.contactUs.emailPlaceholder': 'Enter your email address',
    'page.contactUs.subject': 'Subject',
    'page.contactUs.subjectPlaceholder': 'How can we help you?',
    'page.contactUs.message': 'Message',
    'page.contactUs.messagePlaceholder': 'Tell us more about your inquiry...',
    'page.contactUs.sendMessage': 'Send Message',
    'page.contactUs.sending': 'Sending...',
    'page.contactUs.messageSent': 'Your message has been sent successfully!',
    'page.contactUs.inquiryType': 'Inquiry Type',
    'page.contactUs.priority': 'Priority',
    'page.contactUs.messageFailed': 'Failed to send message. Please try again.',
    'page.contactUs.inquiryExcelUpload': 'Excel Upload Problem',
    'page.contactUs.inquiryTemplateDownload': 'Template Download Problem',
    'page.contactUs.inquiryDashboardIncorrect': 'Dashboard Numbers Not Correct',
    'page.contactUs.inquiryDarkMode': 'Dark Mode or Display Issue',
    'page.contactUs.inquiryLogin': 'Login Problem',
    'page.contactUs.inquiryImportOrder': 'Data Import Order Problem',
    'page.contactUs.inquiryMissingMaster': 'Missing Accounts/Products/Sites',
    'page.contactUs.inquiryScenario': 'Scenario or Forecast Problem',
    'page.contactUs.inquiryExchangeRate': 'Exchange Rate Problem',
    'page.contactUs.inquiryGeneral': 'General Question',
    'page.contactUs.priorityLow': 'Low',
    'page.contactUs.priorityNormal': 'Normal',
    'page.contactUs.priorityHigh': 'High',
    'page.contactUs.priorityUrgent': 'Urgent',

    /* AI Settings */
    'page.aiSettings.title': 'AI Integration',
    'page.aiSettings.description': 'Configure AI-powered scenario suggestions',
    'page.aiSettings.provider': 'AI Provider',
    'page.aiSettings.apiKey': 'API Key',
    'page.aiSettings.apiKeyPlaceholder': 'Enter your Gemini API key',
    'page.aiSettings.model': 'Model',
    'page.aiSettings.testConnection': 'Test Connection',
    'page.aiSettings.save': 'Save Settings',
    'page.aiSettings.enabled': 'AI Enabled',
    'page.aiSettings.disabled': 'AI Disabled',
    'page.aiSettings.noKeyConfigured': 'Add your Gemini API key in Settings → AI Integration to enable AI suggestions.',
    'page.aiSettings.saveSuccess': 'AI settings saved successfully',
    'page.aiSettings.saveFailed': 'Failed to save AI settings',

    /* Import Error Response */
    'import.error.title': 'Cannot import {module}',
    'import.error.missingData': 'Some required master data is missing. Import the required data first, then upload this file again.',
    'import.error.requiredSteps': 'Required Steps:',
    'import.error.actions.downloadTemplate': 'Download Template',
    'import.error.actions.downloadMasterData': 'Download Master Data Template',
    'import.error.actions.viewImportOrder': 'View Import Order',
    'import.error.actions.clearReUpload': 'Clear & Re-upload',
    'import.error.steps.importAccounts': 'Import Accounts',
    'import.error.steps.importSites': 'Import Sites',
    'import.error.steps.importCostCenters': 'Import Cost Centers',
    'import.error.steps.importUnits': 'Import Units',
    'import.error.steps.importSuppliers': 'Import Suppliers',
    'import.error.steps.importCustomers': 'Import Customers',
    'import.error.steps.importMaterials': 'Import Materials',
    'import.error.steps.importProducts': 'Import Products',
    'import.error.steps.uploadAgain': 'Upload {module} again',
    'import.error.missingAccount': 'Account "{value}" not found (Row {row}, Column: {column})',
    'import.error.missingSite': 'Site "{value}" not found (Row {row}, Column: {column})',
    'import.error.missingCostCenter': 'Cost Center "{value}" not found (Row {row}, Column: {column})',
    'import.error.missingProduct': 'Product "{value}" not found (Row {row}, Column: {column})',
    'import.error.missingMaterial': 'Material "{value}" not found (Row {row}, Column: {column})',
    'import.error.missingCustomer': 'Customer "{value}" not found (Row {row}, Column: {column})',
    'import.error.fixAccount': 'Add this account in Accounts, or choose an existing account from the reference sheet.',
    'import.error.fixSite': 'Add this site in Sites, or choose an existing site from the reference sheet.',
    'import.error.fixCostCenter': 'Add this cost center in Cost Centers, or choose an existing cost center from the reference sheet.',
    'import.error.fixProduct': 'Add this product in Products, or choose an existing product from the reference sheet.',
    'import.error.fixMaterial': 'Add this material in Materials, or choose an existing material from the reference sheet.',
    'import.error.fixCustomer': 'Add this customer in Customers, or choose an existing customer from the reference sheet.',
    'import.error.ambiguousMatch': '"{value}" matches multiple records: {matches}. Please use the exact code.',
    'import.error.rowDetails': 'Row Details',
    'import.error.noErrors': 'No errors found',
    'import.error.invalidRows': '{n} row(s) have errors',
    'import.error.validRows': '{n} row(s) are valid',
    'import.error.howToFix': 'How to Fix',
    'import.error.requiredImportOrder': 'Required Import Order',
    'import.error.downloadEmptyTemplate': 'Download Empty Budget Template',
    'import.error.downloadMasterData': 'Download Master Data Templates',
    'import.error.goToExcelIntegration': 'Go to Excel Integration',
    'import.error.importBudgetLines': 'Required import order for Budget Lines:',
    'import.error.fileTooLarge': 'The uploaded file exceeds the allowed size (50 MB).',
    'import.error.unsupportedFileType': 'This file type is not supported. Please upload a CSV (.csv) or Excel (.xlsx, .xls) file.',
    'import.error.numbersNotSupported': 'Apple Numbers files (.numbers) are not supported. Please export your spreadsheet as CSV or Excel (.xlsx) before uploading.',
    'import.error.emptyFile': 'The uploaded file is empty. Please add data before importing.',
    'import.error.emptyTemplate': 'This template contains no data rows. Please fill it before importing.',
    'import.error.summary': 'Import Summary',
  },

  ar: {
    'app.name': 'idiibi FPA pro',
    'app.tagline': 'التخطيط والتحليل المالي',

    /* Navigation */
    'nav.dashboard': 'لوحة التحكم',
    'nav.planning': 'التخطيط',
    'nav.budgets': 'الميزانيات',
    'nav.forecasts': 'التوقعات',
    'nav.scenarios': 'السيناريوهات',
    'nav.productionPlanning': 'تخطيط الإنتاج',
    'nav.headcountPlans': 'خطط التوظيف',
    'nav.reportsAnalysis': 'التقارير والتحليل',
    'nav.reports': 'التقارير',
    'nav.varianceAnalysis': 'تحليل الانحراف',
    'nav.yearComparison': 'مقارنة سنة بسنة',
    'nav.operations': 'العمليات',
    'nav.inventory': 'المخزون',
    'nav.approvals': 'الموافقات',
    'nav.promotions': 'العروض الترويجية',
    'nav.rawMaterialPrices': 'أسعار المواد الخام',
    'nav.excelImports': 'استيراد إكسل',
    'nav.excelIntegration': 'تكامل الإكسل',
    'nav.actualImports': 'استيراد الفعلي',
    'nav.connections': 'الاتصالات',
    'nav.importMappings': 'تعيينات الاستيراد',
    'nav.exchangeRates': 'أسعار الصرف',
    'nav.masterData': 'البيانات الأساسية',
    'nav.companies': 'الشركات',
    'nav.sites': 'المواقع',
    'nav.units': 'وحدات القياس',
    'nav.accounts': 'دليل الحسابات',
    'nav.costCenters': 'مراكز التكلفة',
    'nav.productCategories': 'تصنيفات المنتجات',
    'nav.suppliers': 'الموردين',
    'nav.customers': 'العملاء',
    'nav.customerSectors': 'قطاعات العملاء',
    'nav.customerPriceLists': 'قوائم الأسعار',
    'nav.customerMonthlyDiscounts': 'خصومات العملاء',
    'nav.sectorMonthlyDiscounts': 'خصومات القطاعات',
    'nav.products': 'المنتجات',
    'nav.materials': 'المواد الخام',
    'nav.bomRecipes': 'وصفات التصنيع',
    'nav.systemControl': 'التحكم في النظام',
    'nav.kpiTargets': 'مستهدفات الأداء',
    'nav.notificationRules': 'قواعد الإشعارات',
    'nav.auditLogs': 'سجل التدقيق',
    'nav.settings': 'الإعدادات',
    'nav.users': 'المستخدمين',
    'nav.tenants': 'المؤسسات',
    'nav.roles': 'الأدوار',
    'nav.overview': 'نظرة عامة',
    'nav.modules': 'الوحدات',
    'nav.notifications': 'الإشعارات',
    'nav.approve': 'اعتماد',

    /* Common */
    'common.search': 'بحث',
    'common.save': 'حفظ',
    'common.saveChanges': 'حفظ التغييرات',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.view': 'عرض',
    'common.create': 'إنشاء',
    'common.update': 'تحديث',
    'common.close': 'إغلاق',
    'common.confirm': 'تأكيد',
    'common.yes': 'نعم',
    'common.no': 'لا',
    'common.loading': 'جارٍ التحميل...',
    'common.error': 'خطأ',
    'common.success': 'تم بنجاح',
    'common.enabled': 'مفعَّل',
    'common.disabled': 'معطَّل',
    'settings.myAccount': 'حسابي',
    'settings.myAccountDesc': 'تحديث بياناتك الشخصية وكلمة المرور',
    'settings.phone': 'الهاتف',
    'settings.saveProfile': 'حفظ البيانات',
    'settings.changePassword': 'تغيير كلمة المرور',
    'settings.currentPassword': 'كلمة المرور الحالية',
    'settings.newPassword': 'كلمة المرور الجديدة',
    'settings.confirmPassword': 'تأكيد كلمة المرور الجديدة',
    'settings.passwordTooShort': 'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف',
    'settings.passwordMismatch': 'كلمتا المرور الجديدتان غير متطابقتين',
    'settings.passwordChanged': 'تم تغيير كلمة المرور بنجاح',
    'settings.showPasswords': 'إظهار كلمات المرور',
    'settings.hidePasswords': 'إخفاء كلمات المرور',
    'settings.showTour': 'عرض جولة التعريف مرة أخرى',
    'settings.companyTax': 'بيانات الشركة والضرائب',
    'settings.companyTaxDesc': 'التسجيل القانوني والبيانات الضريبية وموقع النشاط',
    'settings.legalName': 'الاسم القانوني',
    'settings.taxNumber': 'رقم التسجيل الضريبي',
    'settings.commercialReg': 'رقم السجل التجاري',
    'settings.country': 'الدولة',
    'settings.governorate': 'المحافظة / المنطقة',
    'settings.city': 'المدينة',
    'settings.postalCode': 'الرمز البريدي',
    'settings.address': 'العنوان',
    'settings.einvoice': 'الفاتورة الإلكترونية',
    'settings.einvoiceDesc': 'إعدادات الفوترة الإلكترونية وأنواع الفواتير (منظومة مصر ETA وغيرها)',
    'settings.einvoiceEnabled': 'حالة الفاتورة الإلكترونية',
    'settings.einvoiceEnv': 'البيئة',
    'settings.envSandbox': 'تجريبية (اختبار)',
    'settings.envProduction': 'إنتاج (فعلية)',
    'settings.etaConfig': 'إعدادات منظومة الضرائب المصرية (ETA)',
    'settings.activityCode': 'كود النشاط',
    'settings.branchCode': 'كود الفرع',
    'settings.invoiceTypes': 'أنواع الفواتير',
    'settings.typeCode': 'الكود',
    'settings.typeName': 'اسم النوع',
    'settings.addType': 'إضافة',
    'common.retry': 'إعادة المحاولة',
    'common.noData': 'لا توجد بيانات',
    'common.noResults': 'لا توجد نتائج',
    'common.actions': 'الإجراءات',
    'common.status': 'الحالة',
    'common.name': 'الاسم',
    'common.email': 'البريد الإلكتروني',
    'common.phone': 'الهاتف',
    'common.type': 'النوع',
    'common.active': 'نشط',
    'common.inactive': 'غير نشط',
    'common.all': 'الكل',
    'common.filter': 'تصفية',
    'common.clear': 'مسح',
    'common.export': 'تصدير',
    'common.exportFailed': 'فشل التصدير — {error}',
    'common.import': 'استيراد',
    'common.download': 'تحميل',
    'common.upload': 'رفع',
    'common.back': 'رجوع',
    'common.next': 'التالي',
    'common.previous': 'السابق',
    'common.page': 'صفحة',
    'common.of': 'من',
    'common.showing': 'عرض',
    'common.to': 'إلى',
    'common.entries': 'مدخل',
    'common.total': 'الإجمالي',
    'common.id': 'المعرف',
    'common.code': 'الكود',
    'common.description': 'الوصف',
    'common.notes': 'ملاحظات',
    'common.date': 'التاريخ',
    'common.from': 'من',
    'common.selectCompany': 'اختر شركة...',
    'common.noCompany': 'لم يتم اختيار شركة',
    'common.signOut': 'تسجيل الخروج',
    'common.signIn': 'تسجيل الدخول',
    'common.password': 'كلمة المرور',
    'common.tenantId': 'معرف المؤسسة',
    'common.tenantIdHint': 'معرف المؤسسة الرقمي',
    'common.emailPlaceholder': 'you@company.com',
    'common.passwordPlaceholder': '••••••••',
    'common.language': 'اللغة',
    'common.theme': 'المظهر',
    'common.light': 'فاتح',
    'common.dark': 'داكن',
    'common.system': 'النظام',
    'common.currency': 'العملة',
    'common.notifications': 'الإشعارات',
    'common.unread': 'غير مقروء',
    'common.noUnreadAlerts': 'لا توجد إشعارات غير مقروءة',
    'common.everythingRunning': 'كل شيء يعمل بسلاسة.',
    'common.markAsRead': 'تحديد كمقروء',
    'common.timeAgo.justNow': 'الآن',
    'common.timeAgo.minutesAgo': 'منذ {n} د',
    'common.timeAgo.hoursAgo': 'منذ {n} س',
    'common.timeAgo.daysAgo': 'منذ {n} ي',
    'common.timeAgo.monthsAgo': 'منذ {n} ش',
    'common.viewAllAlerts': 'عرض كل الإشعارات',
    'common.confirmDelete': 'تأكيد الحذف',
    'common.confirmDeleteMessage': 'هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء.',
    'common.cancelDelete': 'إلغاء',
    'common.createdSuccess': 'تم الإنشاء بنجاح.',
    'common.unknown': 'غير معروف',
    'common.updatedSuccess': 'تم التحديث بنجاح.',
    'common.deletedSuccess': 'تم الحذف بنجاح.',
    'common.saving': 'جارٍ الحفظ...',
    'common.deleteFailed': 'فشل الحذف.',
    'common.importSuccess': 'تم الاستيراد بنجاح.',
    'common.required': 'هذا الحقل مطلوب',
    'common.invalidEmail': 'البريد الإلكتروني غير صالح',
    'common.minLength': 'يجب أن يكون على الأقل {n} أحرف',
    'common.installApp': 'تثبيت التطبيق',
    'common.installAppDescription': 'قم بتثبيت idiibi FPA للحصول على أفضل تجربة',
    'common.install': 'تثبيت',
    'common.notNow': 'ليس الآن',
    'common.records': 'سجل',
    'common.importFrom': 'استيراد من',
    'common.exportTo': 'تصدير إلى',
    'common.viewDetails': 'عرض التفاصيل',
    'common.remove': 'إزالة',
    'common.add': 'إضافة',
    'common.duplicate': 'نسخ',
    'common.archive': 'أرشفة',
    'common.restore': 'استعادة',
    'common.select': 'اختيار',
    'common.optional': 'اختياري',
    'common.permission': 'صلاحية',
    'common.reject': 'رفض',
    'common.approve': 'اعتماد',
    'common.logout': 'تسجيل الخروج',
    'common.login': 'تسجيل الدخول',
    'common.submit': 'تقديم',
    'common.cancelled': 'ملغي',
    'common.completed': 'مكتمل',
    'common.submitted': 'مقدم',
    'common.draft': 'مسودة',
    'common.rejected': 'مرفوض',
    'common.approved': 'معتمد',
    'common.pending': 'قيد الانتظار',
    'common.allMonths': 'كل الأشهر',
    'common.allSites': 'كل المواقع',
    'common.allProducts': 'كل المنتجات',
    'common.allCustomers': 'كل العملاء',
    'common.allAccounts': 'كل الحسابات',
    'common.noActiveCompany': 'لا توجد شركة نشطة',
    'common.noActiveCompanyDesc': 'اختر شركة من الشريط الجانبي للمتابعة.',
    'common.selectCompanyFromSidebar': 'يرجى اختيار شركة من الشريط الجانبي قبل عرض هذه الصفحة.',
    'common.fiscalYear': 'السنة المالية',
    'common.periodType': 'نوع الفترة',
    'common.version': 'الإصدار',
    'common.amount': 'المبلغ',
    'common.quantity': 'الكمية',
    'common.unitPrice': 'سعر الوحدة',
    'common.month': 'الشهر',
    'common.year': 'السنة',
    'common.recordsFound': '{n} سجل',
    'common.days': 'يوم',
    'common.items': 'عناصر',
    'common.period': 'الفترة',
    'common.region': 'المنطقة',
    'common.address': 'العنوان',
    'common.startDate': 'تاريخ البداية',
    'common.endDate': 'تاريخ النهاية',
    'common.budget': 'الميزانية',
    'common.cost': 'التكلفة',
    'common.revenue': 'الإيرادات',
    'common.updateAvailable': 'تحديث متاح',

    /* Status */
    'status.success': 'نجاح',
    'status.warning': 'تحذير',
    'status.danger': 'خطأ',
    'status.info': 'معلومات',
    'status.active': 'نشط',
    'status.inactive': 'غير نشط',
    'status.pending': 'قيد الانتظار',
    'status.approved': 'معتمد',
    'status.rejected': 'مرفوض',
    'status.draft': 'مسودة',
    'status.submitted': 'مقدم',
    'status.validated': 'تم التحقق',
    'status.posted': 'مرحل',
    'status.locked': 'مقفول',
    'fiscalLock.locked': 'الفترة المالية مقفلة.',
    'fiscalLock.notAllowed': 'هذا الإجراء غير مسموح به خلال فترة مالية مقفلة.',
    'fiscalLock.overrideReasonRequired': 'سبب تجاوز القفل مطلوب للمسؤول.',
    'fiscalLock.overrideAndContinue': 'تجاوز القفل والمتابعة.',
    'status.failed': 'فشل',
    'status.completed': 'مكتمل',
    'status.processing': 'قيد المعالجة',

    /* Account types */
    'accountType.revenue': 'إيراد',
    'accountType.expense': 'مصروف',
    'accountType.asset': 'أصل',
    'accountType.liability': 'خصم',
    'accountType.equity': 'حقوق ملكية',

    /* Entity types */
    'entityType.user': 'مستخدم',
    'entityType.company': 'شركة',
    'entityType.tenant': 'مستأجر',
    'entityType.bomRecipe': 'وصفة تصنيع',
    'entityType.budgetCycle': 'دورة ميزانية',
    'entityType.forecastCycle': 'دورة توقعات',
    'entityType.scenario': 'سيناريو',
    'entityType.actualImport': 'استيراد فعلي',
    'entityType.account': 'حساب',
    'entityType.site': 'موقع',

    /* Actions */
    'action.login': 'تسجيل دخول',
    'action.update': 'تحديث',
    'action.delete': 'حذف',
    'action.create': 'إنشاء',
    'action.statusChange': 'تغيير حالة',

    /* Site types */
    'siteType.factory': 'مصنع',
    'siteType.branch': 'فرع',
    'siteType.warehouse': 'مخزن',
    'siteType.office': 'مكتب',
    'siteType.other': 'أخرى',

    /* Source values */
    'source.manual': 'يدوي',
    'source.api': 'API',
    'source.import': 'مستورد',

    /* Employment types */
    'employmentType.fullTime': 'دوام كامل',
    'employmentType.partTime': 'دوام جزئي',
    'employmentType.contract': 'عقد',
    'employmentType.seasonal': 'موسمي',

    /* Unit names */
    'unit.kilogram': 'كيلوجرام',
    'unit.liter': 'لتر',
    'unit.metricTon': 'طن متري',
    'unit.piece': 'قطعة',

    /* Known names */
    'company.nileFreshRetailChain': 'سلسلة نايل فريش للتجزئة',
    'company.iDiibiManufacturingCo': 'شركة آي ديبي للتصنيع',
    'company.foodCompany': 'شركة أغذية',
    'costCenter.administration': 'الإدارة',
    'costCenter.productionDept': 'قسم الإنتاج',
    'costCenter.salesAndMarketing': 'المبيعات والتسويق',

    /* Forecast methods */
    'forecastMethod.manual': 'يدوي',
    'forecastMethod.rolling': 'متجدد (ترحيل الميزانية)',
    'forecastMethod.driverBased': 'قائم على المحركات (نمو)',
    'forecastMethod.aiAssisted': 'محرك إحصائي بالذكاء الاصطناعي',
    'forecastMethod.seasonalAdjusted': 'معدل موسمي (السوق المصري)',
    'forecastMethod.hybrid': 'هجين (الأكثر دقة)',

    /* Scenario subtypes */
    'scenarioSubtype.increaseMaterialPrices': 'زيادة أسعار المواد',
    'scenarioSubtype.currencyRateChange': 'تغير سعر الصرف',
    'scenarioSubtype.demandDecrease': 'انخفاض الطلب',
    'scenarioSubtype.branchExpansion': 'توسيع الفرع',

    /* Scenario default names */
    'scenarioDefaultName.increaseMaterialPrices': 'سيناريو زيادة أسعار المواد',
    'scenarioDefaultName.currencyRateChange': 'سيناريو تغير سعر الصرف',
    'scenarioDefaultName.demandDecrease': 'سيناريو انكماش الطلب',
    'scenarioDefaultName.branchExpansion': 'سيناريو توسيع الفرع',

    /* Period types */
    'periodType.annual': 'سنوي',
    'periodType.quarterly': 'ربع سنوي',
    'periodType.monthly': 'شهري',

    /* Connection types */
    'connectionType.oracle': 'أوراكل',
    'connectionType.sap': 'SAP',
    'connectionType.erp': 'ERP',
    'connectionType.pms': 'PMS',
    'connectionType.odoo': 'أودو',
    'connectionType.pos': 'نقطة البيع',
    'connectionType.woocommerce': 'ووكومرس',
    'connectionType.restApi': 'REST API',
    'connectionType.sftp': 'SFTP',
    'connectionType.custom': 'مخصص',

    /* Import types */
    'importType.sales': 'معاملات المبيعات',
    'importType.expenses': 'المصروفات / قيود اليومية',
    'importType.production': 'سجلات الإنتاج',
    'importType.inventory': 'لقطات المخزون',
    'importType.gl': 'دفتر الأستاذ العام',
    'importType.cashflow': 'معاملات التدفق النقدي',
    'importType.payroll': 'ملخصات الرواتب',

    /* Sync schedules */
    'syncSchedule.manual': 'يدوي',
    'syncSchedule.hourly': 'كل ساعة',
    'syncSchedule.daily': 'يومي',
    'syncSchedule.weekly': 'أسبوعي',
    'syncSchedule.monthly': 'شهري',

    /* Source systems */
    'sourceSystem.excel': 'إكسل',
    'sourceSystem.oracle': 'أوراكل',
    'sourceSystem.sap': 'SAP',
    'sourceSystem.erp': 'ERP',
    'sourceSystem.pms': 'PMS',
    'sourceSystem.odoo': 'أودو',
    'sourceSystem.pos': 'نقطة البيع',
    'sourceSystem.woocommerce': 'ووكومرس',
    'sourceSystem.manual': 'يدوي',
    'sourceSystem.api': 'API',
    'sourceSystem.custom': 'مخصص',

    /* Trigger types */
    'triggerType.variancePct': 'حد نسبة الانحراف',
    'triggerType.varianceAmount': 'حد المبلغ المطلق للانحراف',
    'triggerType.kpiBreach': 'اختراق هدف الأداء',
    'triggerType.budgetApproval': 'اعتماد الميزانية مطلوب',
    'triggerType.forecastApproval': 'اعتماد التوقع مطلوب',
    'triggerType.importFailed': 'فشل استيراد البيانات',

    /* Driver types */
    'driverType.headcount': 'عدد الموظفين',
    'driverType.unitsSold': 'الوحدات المباعة',
    'driverType.sqFt': 'المساحة بالقدم المربع',
    'driverType.customers': 'العملاء',
    'driverType.transactions': 'المعاملات',

    /* Report types */
    'reportType.pl': 'الأرباح والخسائر (P&L)',
    'reportType.cashflow': 'قائمة التدفق النقدي',
    'reportType.grossMargin': 'تحليل هامش الربح الإجمالي',
    'reportType.netProfit': 'هامش صافي الربح',
    'reportType.budgetVsActual': 'الميزانية مقابل الفعلي',
    'reportType.forecastAccuracy': 'دقة التوقعات',
    'reportType.productProfitability': 'ربحية المنتج',
    'reportType.branchProfitability': 'ربحية الفرع / الموقع',
    'reportType.factoryCosting': 'تحليل تكلفة المصنع',
    'reportType.inventoryCoverage': 'تغطية المخزون',
    'reportType.slowMovingItems': 'المخزون بطيء الحركة',
    'reportType.wastageAnalysis': 'الهدر المعياري مقابل الفعلي',
    'reportType.customerProfitability': 'ربحية العميل',
    'reportType.productCostVariance': 'انحراف تكلفة المنتج',
    'reportType.productionCapacity': 'الطاقة الإنتاجية',
    'reportType.cashFlowForecast': 'توقعات التدفق النقدي',

    /* Report categories */
    'reportCategory.financial': 'القوائم المالية',
    'reportCategory.performance': 'الأداء والانحرافات',
    'reportCategory.operations': 'العمليات والتكاليف',

    /* Dashboard */
    'page.dashboard.title': 'لوحة التحكم',
    'page.dashboard.revenue': 'إجمالي الإيرادات',
    'page.dashboard.expenses': 'إجمالي المصروفات',
    'page.dashboard.grossProfit': 'إجمالي الربح',
    'page.dashboard.netProfit': 'صافي الربح',
    'page.dashboard.cashBalance': 'الرصيد النقدي',
    'page.dashboard.budgetUtilization': 'استخدام الميزانية',
    'page.dashboard.forecastAccuracy': 'دقة التوقعات',
    'page.dashboard.topProducts': 'أفضل المنتجات',
    'page.dashboard.topCustomers': 'أفضل العملاء',
    'page.dashboard.topBranches': 'أفضل الفروع',
    'page.dashboard.revenueTrend': 'اتجاه الإيرادات',
    'page.dashboard.expensesTrend': 'اتجاه المصروفات',
    'page.dashboard.grossProfitTrend': 'اتجاه إجمالي الربح',
    'page.dashboard.netProfitTrend': 'اتجاه صافي الربح',
    'page.dashboard.cashBalanceTrend': 'اتجاه الرصيد النقدي',
    'page.dashboard.financialOverview': 'نظرة مالية للسنة المالية {year}',
    'page.dashboard.ytdLabel': 'الفعلي منذ بداية العام',
    'page.dashboard.latestLabel': 'الأحدث',
    'page.dashboard.actualLabel': 'الفعلي',
    'page.dashboard.budgetLabel': 'الميزانية',
    'page.dashboard.forecastLabel': 'التوقع',
    'page.dashboard.netProfitDesc': 'الفعلي منذ بداية العام',
    'page.dashboard.budgetUtilDesc': 'الإيرادات: {rev} / المصروفات: {exp}',
    'page.dashboard.forecastAccDesc': 'مقارنة بالفعلي',
    'page.dashboard.expensesYtd': 'الفعلي منذ بداية العام',
    'page.dashboard.revenueYtd': 'الفعلي منذ بداية العام',
    'page.dashboard.grossProfitYtd': 'الفعلي منذ بداية العام',
    'page.dashboard.cashBalanceLatest': 'الأحدث',
    'page.dashboard.trendDataEmptyTitle': 'لا توجد بيانات اتجاه',
    'page.dashboard.trendDataEmptyDesc': 'ستظهر بيانات الفعلي والميزانية والتوقعات هنا.',
    'page.dashboard.noDataYet': 'لا توجد بيانات بعد.',
    'page.dashboard.noCompanyTitle': 'لا توجد شركة نشطة',
    'page.dashboard.noCompanyDesc': 'اختر شركة من الشريط الجانبي لعرض لوحة التحكم.',
    'page.dashboard.refreshing': 'جاري التحديث…',
    'page.dashboard.executiveSummary': 'ملخص تنفيذي',
    'page.dashboard.ebitda': 'إيرادات قبل الفوائد والضرائب',
    'page.dashboard.operatingProfit': 'الربح التشغيلي',
    'page.dashboard.cashFlow': 'التدفقات النقدية',
    'page.dashboard.workingCapital': 'رأس المال العامل',
    'page.dashboard.accountsReceivable': 'الحسابات المدينة',
    'page.dashboard.accountsPayable': 'الحسابات الدائنة',
    'page.dashboard.inventoryValue': 'قيمة المخزون',
    'page.dashboard.inventoryCoverage': 'تغطية المخزون',
    'page.dashboard.productionCost': 'تكلفة الإنتاج',
    'page.dashboard.manufacturingCost': 'تكلفة التصنيع',
    'page.dashboard.totalBudget': 'إجمالي الميزانية',
    'page.dashboard.actualCost': 'التكلفة الفعلية',
    'page.dashboard.remainingBudget': 'الميزانية المتبقية',
    'page.dashboard.totalIncome': 'إجمالي الإيرادات',
    'page.dashboard.totalCustomers': 'إجمالي العملاء',
    'page.dashboard.totalSuppliers': 'إجمالي الموردين',
    'page.dashboard.totalProducts': 'إجمالي المنتجات',
    'page.dashboard.totalMaterials': 'إجمالي المواد',
    'page.dashboard.totalUsers': 'إجمالي المستخدمين',
    'page.dashboard.pendingApprovals': 'الموافقات المعلقة',
    'page.dashboard.notificationCount': 'الإشعارات',
    'page.dashboard.failedImports': 'عمليات الاستيراد الفاشلة',
    'page.dashboard.successfulImports': 'عمليات الاستيراد الناجحة',
    'page.dashboard.exchangeRates': 'أسعار الصرف',
    'page.dashboard.marketOverview': 'نظرة عامة على السوق',
    'page.dashboard.lastSync': 'آخر مزامنة',
    'page.dashboard.staleRates': 'أسعار قديمة',
    'page.dashboard.staleRatesDesc': 'واجهات البث المباشر غير متاحة؛ عرض الأسعار المخزنة.',
    'page.dashboard.dailyChange': 'التغيير اليومي',
    'page.dashboard.vsPreviousYear': 'مقارنة بالسنة السابقة',
    'page.dashboard.vsPreviousMonth': 'مقارنة بالشهر السابق',
    'page.dashboard.kpiSectionLabel': 'مؤشرات الأداء الرئيسية',
    'page.dashboard.revenueVsExpense': 'الإيرادات مقابل المصروفات',
    'page.dashboard.budgetVsActual': 'الميزانية مقابل الفعلي',
    'page.dashboard.profitabilityTrend': 'اتجاه الربحية',
    'page.dashboard.monthlyComparison': 'المقارنة الشهرية',
    'page.dashboard.days': 'يوم',
    'page.dashboard.financialPerformance': 'الأداء المالي',
    'page.dashboard.planningForecast': 'التخطيط والتوقعات',
    'page.dashboard.operations': 'العمليات',
    'page.dashboard.alertsActions': 'التنبيهات والإجراءات',
    'page.dashboard.moduleSummary': 'ملخص الوحدات',
    'page.dashboard.noActiveAlerts': 'لا توجد تنبيهات نشطة — كل شيء على ما يرام!',
    'page.dashboard.moduleCompanies': 'الشركات',
    'page.dashboard.moduleSites': 'المواقع',
    'page.dashboard.moduleUsers': 'المستخدمون',
    'page.dashboard.moduleProducts': 'المنتجات',
    'page.dashboard.moduleMaterials': 'المواد',
    'page.dashboard.moduleSuppliers': 'الموردون',
    'page.dashboard.moduleCustomers': 'العملاء',
    'page.dashboard.moduleBoms': 'قوائم المواد',
    'page.dashboard.moduleBudgets': 'الميزانيات',
    'page.dashboard.moduleForecasts': 'التوقعات',
    'page.dashboard.moduleActuals': 'البيانات الفعلية',
    'page.dashboard.moduleScenarios': 'السيناريوهات',
    'page.dashboard.moduleAuditLogs': 'سجلات المراجعة',
    'page.dashboard.moduleNotifications': 'الإشعارات',
    'page.dashboard.filterBar': 'الفلاتر',
    'page.dashboard.periodYtd': 'منذ بداية السنة',
    'page.dashboard.periodQ1': 'الربع الأول',
    'page.dashboard.periodQ2': 'الربع الثاني',
    'page.dashboard.periodQ3': 'الربع الثالث',
    'page.dashboard.periodQ4': 'الربع الرابع',
    'page.dashboard.periodLast12': 'آخر 12 شهر',
    'page.dashboard.lastUpdated': 'آخر تحديث',

    /* Budgets */
    'page.budgets.title': 'الميزانيات',
    'page.budgets.createTitle': 'إنشاء دورة ميزانية',
    'page.budgets.editTitle': 'تعديل دورة الميزانية',
    'page.budgets.description': 'إنشاء وإدارة دورات الميزانية المالية للشركة.',
    'page.budgets.detailDescription': 'املأ معايير الميزانية وأضف بنود التفاصيل.',
    'page.budgets.fiscalYearLabel': 'السنة المالية',
    'page.budgets.periodTypeLabel': 'نوع الفترة',
    'page.budgets.versionLabel': 'الإصدار',
    'page.budgets.totalBudgetedLabel': 'إجمالي الميزانية',
    'page.budgets.budgetLinesLabel': 'بنود الميزانية',
    'page.budgets.addLine': 'إضافة بند',
    'page.budgets.noLines': 'لم تتم إضافة بنود ميزانية بعد. انقر "إضافة بند".',
    'page.budgets.addBudget': 'إضافة ميزانية',
    'page.budgets.importLines': 'استيراد بنود الميزانية',
    'page.budgets.searchPlaceholder': 'بحث في الميزانيات...',
    'page.budgets.emptyTitle': 'لا توجد ميزانيات بعد',
    'page.budgets.emptyDesc': 'أنشئ دورة ميزانية جديدة لبدء التخطيط المالي.',
    'page.budgets.submitForApproval': 'تقديم للاعتماد',
    'page.budgets.pendingApproval': 'في انتظار الاعتماد — قيد المراجعة في صفحة الموافقات.',
    'page.budgets.approve': 'اعتماد',
    'page.budgets.reject': 'رفض',
    'page.budgets.lockCycle': 'قفل الدورة',
    'page.budgets.revertToDraft': 'إعادة للمسودة',
    'page.budgets.cycleLocked': 'هذه الدورة مقفولة ولا يمكن تعديلها.',
    'page.budgets.cycleLockedDesc': 'النسخة المعتمدة نهائية ولا يمكن تعديلها.',
    'page.budgets.transitionStatus': 'حالة الانتقال:',
    'page.budgets.accountCode': 'كود الحساب',
    'page.budgets.accountName': 'اسم الحساب',
    'page.budgets.rolledUpTotal': 'الإجمالي المجمع',
    'page.budgets.directTotal': 'الإجمالي المباشر',
    'page.budgets.site': 'الموقع',
    'page.budgets.costCenter': 'مركز التكلفة',
    'page.budgets.productCustomerMaterial': 'المنتج / العميل / المادة',
    'page.budgets.nameLabel': 'اسم الميزانية',
    'page.budgets.deleteConfirmMsg': 'هل أنت متأكد من حذف دورة الميزانية "{name}"؟ سيتم حذف جميع بنود الميزانية المرتبطة. لا يمكن التراجع عن هذا الإجراء.',
    'page.budgets.statusUpdated': 'تم تحديث حالة الدورة إلى {status} بنجاح.',
    'page.budgets.noLinesDetail': 'لا توجد بنود محددة',
    'page.budgets.noLinesDetailDesc': 'قم بتعديل هذه الدورة لإضافة بنود الميزانية.',

    /* Forecasts */
    'page.forecasts.title': 'التوقعات',
    'page.forecasts.createTitle': 'إنشاء دورة توقع',
    'page.forecasts.editTitle': 'تعديل دورة التوقع',
    'page.forecasts.description': 'إنشاء وإدارة دورات التوقعات.',
    'page.forecasts.basePeriodLabel': 'بداية الفترة الأساسية',
    'page.forecasts.methodLabel': 'الطريقة',
    'page.forecasts.linkedScenario': 'السيناريو المرتبط',
    'page.forecasts.none': 'لا يوجد',
    'page.forecasts.totalForecasted': 'إجمالي التوقعات',
    'page.forecasts.forecastLines': 'بنود التوقعات',
    'page.forecasts.addLine': 'إضافة بند',
    'page.forecasts.noLines': 'لم تتم إضافة بنود بعد. انقر "إضافة بند".',
    'page.forecasts.addForecast': 'إضافة توقع',
    'page.forecasts.importLines': 'استيراد بنود التوقعات',
    'page.forecasts.searchPlaceholder': 'بحث في التوقعات...',
    'page.forecasts.emptyTitle': 'لا توجد توقعات بعد',
    'page.forecasts.emptyDesc': 'أنشئ دورة توقع جديدة لبدء التحليل المتجدد.',
    'page.forecasts.generateLines': 'توليد بنود التوقعات',
    'page.forecasts.approvedDone': 'تم الاعتماد — النسخة نهائية',
    'page.forecasts.approvedDesc': 'تم اعتماد التوقع من المدير المالي. النسخة المعتمدة نهائية ولا يمكن تعديلها.',
    'page.forecasts.lockedDesc': 'التوقع مقفول ولا يمكن تعديله.',
    'page.forecasts.driverType': 'نوع المحرك',
    'page.forecasts.deleteConfirmMsg': 'هل أنت متأكد من حذف دورة التوقع "{name}"؟ سيتم حذف جميع البنود المرتبطة. لا يمكن التراجع عن هذا الإجراء.',
    'page.forecasts.statusUpdated': 'تم تحديث حالة التوقع إلى {status} بنجاح.',
    'page.forecasts.noLinesDetail': 'لا توجد بنود محددة',

    /* Scenarios */
    'page.scenarios.title': 'تخطيط السيناريوهات',
    'page.scenarios.description': 'محاكاة قرارات تخطيط الأعمال وتحليل الحساسية.',
    'page.scenarios.createTitle': 'نموذج سيناريو جديد',
    'page.scenarios.editTitle': 'تعديل نموذج السيناريو',
    'page.scenarios.scenarioModels': 'نماذج السيناريوهات',
    'page.scenarios.simulationPreview': 'معاينة محاكاة التأثير',
    'page.scenarios.sensitivitySimulator': 'محاكي الحساسية',
    'page.scenarios.simulationSetup': 'إعداد المحاكاة',
    'page.scenarios.baselineType': 'نوع الأساس',
    'page.scenarios.budgetCycle': 'دورة الميزانية',
    'page.scenarios.forecastCycle': 'دورة التوقع',
    'page.scenarios.selectCycle': 'اختر دورة التخطيط',
    'page.scenarios.chooseCycle': 'اختر دورة...',
    'page.scenarios.scenarioModelTemplate': 'قالب نموذج السيناريو',
    'page.scenarios.selectTemplate': 'اختر قالبًا...',
    'page.scenarios.simulationBlocked': 'تم منع المحاكاة',
    'page.scenarios.simulationFailed': 'فشلت المحاكاة',
    'page.scenarios.runSimulation': 'تشغيل محاكاة التأثير',
    'page.scenarios.readyToSimulate': 'جاهز للمحاكاة',
    'page.scenarios.readyToSimulateDesc': 'قم بتكوين خطوط الأساس ونماذج السيناريوهات، ثم شغّل المحاكاة لعرض تحليل التأثير.',
    'page.scenarios.baselineAmount': 'المبلغ الأساسي',
    'page.scenarios.simulatedProjection': 'الإسقاط المحاكى',
    'page.scenarios.simulatedVariance': 'الانحراف المحاكى',
    'page.scenarios.itemizedVariances': 'انحرافات البنود المتوقعة',
    'page.scenarios.account': 'الحساب',
    'page.scenarios.month': 'الشهر',
    'page.scenarios.originalAmt': 'المبلغ الأصلي',
    'page.scenarios.simulatedAmt': 'المبلغ المحاكى',
    'page.scenarios.variance': 'الانحراف',
    'page.scenarios.searchPlaceholder': 'بحث في القوالب...',
    'page.scenarios.emptyTitle': 'لا توجد نماذج سيناريوهات بعد',
    'page.scenarios.emptyDesc': 'قم بتعريف نموذج سيناريو (مثل تغير تكاليف المواد) لمعاينة تأثيره على أرباحك.',
    'page.scenarios.addScenario': 'إضافة سيناريو',
    'page.scenarios.scenarioName': 'اسم نموذج السيناريو',
    'page.scenarios.scenarioType': 'نوع السيناريو',
    'page.scenarios.namePlaceholder': 'مثال: تغير أسعار المواد الربع الرابع',
    'page.scenarios.predefinedTemplates': 'قوالب السيناريوهات الجاهزة',
    'page.scenarios.percentageIncrease': 'نسبة زيادة السعر (%)',
    'page.scenarios.percentageDecrease': 'نسبة انخفاض الطلب (%)',
    'page.scenarios.targetMaterials': 'المواد المستهدفة (اختياري - فارغ ليشمل الكل)',
    'page.scenarios.fromCurrency': 'من عملة',
    'page.scenarios.toCurrency': 'إلى عملة',
    'page.scenarios.newRate': 'سعر الصرف الجديد',
    'page.scenarios.targetSuppliers': 'الموردين المستهدفين (اختياري)',
    'page.scenarios.targetAccounts': 'الحسابات المستهدفة (اختياري)',
    'page.scenarios.targetProducts': 'المنتجات المستهدفة (اختياري - فارغ ليشمل الكل)',
    'page.scenarios.siteName': 'اسم الفرع / الموقع المحاكى',
    'page.scenarios.annualRevenue': 'مبلغ الإيراد السنوي',
    'page.scenarios.annualExpense': 'مبلغ المصروف السنوي',
    'page.scenarios.revenueAccount': 'حساب الإيراد',
    'page.scenarios.expenseAccount': 'حساب المصروف',
    'page.scenarios.saveChanges': 'حفظ التغييرات',
    'page.scenarios.createScenario': 'إنشاء السيناريو',
    'page.scenarios.deleteConfirmMsg': 'هل أنت متأكد من حذف نموذج السيناريو "{name}"؟ سيتم حذف جميع الإعدادات المحفوظة. لا يمكن التراجع عن هذا.',
    'page.scenarios.lockedTitle': 'تخطيط السيناريوهات مقفول',
    'page.scenarios.lockedDesc': 'محاكاة السيناريوهات وتحليل الحساسية وإسقاط التأثير حصرية لباقات الأعمال والمؤسسات.',
    'page.scenarios.noCompanyTitle': 'لا توجد شركة نشطة',
    'page.scenarios.noCompanyDesc': 'يرجى اختيار شركة من الشريط الجانبي قبل تخطيط السيناريوهات.',
    'page.scenarios.records': 'سجل',
    'page.scenarios.pleaseSelectCycle': 'يرجى اختيار دورة تخطيط.',
    'page.scenarios.pleaseSelectTemplate': 'يرجى اختيار قالب نموذج سيناريو.',
    'page.scenarios.templateNotFound': 'نموذج السيناريو المحدد غير موجود.',
    'page.scenarios.assumptionsMissing': 'افتراضات السيناريو مفقودة.',
    'page.scenarios.pctInvalid': 'النسبة المئوية مفقودة أو غير صالحة في إعدادات السيناريو.',
    'page.scenarios.currMissing': 'عملات الصرف (من/إلى) مفقودة في إعدادات السعر.',
    'page.scenarios.rateInvalid': 'سعر الصرف الجديد مفقود أو غير صالح في إعدادات السعر.',
    'page.scenarios.siteMissing': 'اسم الفرع/الموقع المحاكى مفقود في إعدادات توسيع الفرع.',
    'page.scenarios.revenueMissing': 'مبلغ الإيراد السنوي مفقود أو غير صالح في إعدادات توسيع الفرع.',
    'page.scenarios.expenseMissing': 'مبلغ المصروف السنوي مفقود أو غير صالح في إعدادات توسيع الفرع.',
    'page.scenarios.revAccMissing': 'حساب الإيراد في دفتر الأستاذ العام مفقود في إعدادات توسيع الفرع.',
    'page.scenarios.expAccMissing': 'حساب المصروف في دفتر الأستاذ العام مفقود في إعدادات توسيع الفرع.',
    'page.scenarios.invalidSubtype': 'نوع فرعي غير صالح للسيناريو: {sub}',

    /* AI Scenario Planner */
    'page.scenarios.aiPlanner': 'مخطط السيناريوهات بالذكاء الاصطناعي',
    'page.scenarios.generateAiScenario': 'إنشاء سيناريو بالذكاء الاصطناعي',
    'page.scenarios.aiSuggestionsUnavailable': 'اقتراحات الذكاء الاصطناعي غير متاحة. يرجى تكوين GEMINI_API_KEY.',
    'page.scenarios.applyToScenario': 'تطبيق على السيناريو',
    'page.scenarios.expectedImpact': 'التأثير المتوقع',
    'page.scenarios.recommendedActions': 'الإجراءات المقترحة',
    'page.scenarios.confidence': 'مستوى الثقة',
    'page.scenarios.aiGenerating': 'جارٍ توليد سيناريوهات الذكاء الاصطناعي...',
    'page.scenarios.aiGenerateFailed': 'فشل توليد سيناريوهات الذكاء الاصطناعي.',
    'page.scenarios.assumptions': 'الافتراضات',
    'page.scenarios.simulationInputs': 'مدخلات المحاكاة',
    /* AI Scenario type badges */
    'page.scenarios.typeMaterialCost': 'تكلفة المواد',
    'page.scenarios.typeCurrency': 'العملة',
    'page.scenarios.typeDemand': 'الطلب',
    'page.scenarios.typeExpansion': 'التوسع',
    'page.scenarios.typeMixed': 'مختلط',
    /* AI Scenario impact labels */
    'page.scenarios.impactRevenue': 'الإيرادات',
    'page.scenarios.impactCosts': 'التكاليف',
    'page.scenarios.impactGrossMargin': 'هامش الربح',
    'page.scenarios.impactNetProfit': 'صافي الربح',
    'page.scenarios.impactCashFlow': 'التدفق النقدي',

    /* Scenario Costing Impact */
    'page.scenarios.costingImpact': 'تأثير التكلفة',
    'page.scenarios.costingImpactDesc': 'معاينة كيف يؤثر هذا السيناريو على تكاليف وهواشم المنتجات.',
    'page.scenarios.noCostingData': 'لا توجد بيانات تكلفة',
    'page.scenarios.noCostingDataDesc': 'لا توجد بيانات تكلفة منتجات متاحة لهذا السيناريو.',
    'page.scenarios.before': 'قبل',
    'page.scenarios.after': 'بعد',
    'page.scenarios.marginChange': 'تغيير الهامش',
    'page.scenarios.affectedProducts': 'المنتجات المتأثرة',
    'page.scenarios.productName': 'المنتج',
    'page.scenarios.currentMargin': 'الهامش الحالي',
    'page.scenarios.projectedMargin': 'الهامش المتوقع',
    'page.scenarios.marginDelta': 'فرق الهامش',
    'page.scenarios.positiveImpact': 'تأثير إيجابي',
    'page.scenarios.negativeImpact': 'تأثير سلبي',
    'page.scenarios.neutralImpact': 'محايد',
    'page.scenarios.costingBreakdown': 'تفصيل التكاليف',
    'page.scenarios.materialCostChange': 'تغيير تكلفة المواد',
    'page.scenarios.laborCostChange': 'تغيير تكلفة العمالة',
    'page.scenarios.overheadCostChange': 'تغيير تكلفة الصيانة',
    'page.scenarios.profitImpact': 'التأثير على الأرباح',
    'page.scenarios.primaryDriver': 'المحرك الرئيسي',
    'page.scenarios.comparisonTab': 'مقارنة السيناريوهات',
    'page.scenarios.previousYear': 'السنة السابقة',
    'page.scenarios.currentYear': 'السنة الحالية',
    'page.scenarios.selectScenario': 'اختر السيناريو',
    'page.scenarios.category': 'الفئة',

    /* Forecast Costing Summary */
    'page.forecasts.costingSummary': 'ملخص التكلفة',
    'page.forecasts.costingSummaryDesc': 'تحليل التكاليف والهوامش لهذا التوقع.',
    'page.forecasts.noCostingData': 'لا توجد بيانات تكلفة',
    'page.forecasts.noCostingDataDesc': 'لا توجد بيانات تكلفة منتجات متاحة لهذا دورة التوقع.',
    'page.forecasts.totalRevenue': 'إجمالي الإيرادات',
    'page.forecasts.totalCOGS': 'إجمالي تكلفة البضاعة المباعة',
    'page.forecasts.grossMargin': 'هامش الربح الإجمالي',
    'page.forecasts.forecastMargin': 'هامش التوقع',
    'page.forecasts.marginTarget': 'هدف الهامش',
    'page.forecasts.marginStatus': 'حالة الهامش',
    'page.forecasts.aboveTarget': 'فوق الهدف',
    'page.forecasts.belowTarget': 'تحت الهدف',
    'page.forecasts.onTarget': 'على الهدف',
    'page.forecasts.productMarginBreakdown': 'تفصيل هامش المنتجات',
    'page.forecasts.topProducts': 'أفضل المنتجات',
    'page.forecasts.lowMarginProducts': 'منتجات بهامش منخفض',
    'page.forecasts.negativeMarginProducts': 'منتجات بهامش سالب',
    'page.forecasts.costPerUnit': 'التكلفة للوحدة',
    'page.forecasts.quantity': 'الكمية',

    /* Year Comparison */
    'page.yearComparison.title': 'مقارنة سنة بسنة',
    'page.yearComparison.description': 'مقارنة الأداء المالي عبر السنوات.',
    'page.yearComparison.currentYear': 'السنة الحالية',
    'page.yearComparison.previousYear': 'السنة السابقة',
    'page.yearComparison.selectYears': 'اختيار السنوات',
    'page.yearComparison.revenue': 'الإيرادات',
    'page.yearComparison.cogs': 'تكلفة البضاعة المباعة',
    'page.yearComparison.grossProfit': 'الربح الإجمالي',
    'page.yearComparison.expenses': 'المصروفات',
    'page.yearComparison.netProfit': 'صافي الربح',
    'page.yearComparison.grossMargin': 'هامش الربح الإجمالي',
    'page.yearComparison.netMargin': 'هامش صافي الربح',
    'page.yearComparison.varianceAmount': 'مبلغ الانحراف',
    'page.yearComparison.variancePercent': 'نسبة الانحراف %',
    'page.yearComparison.trend': 'الاتجاه',
    'page.yearComparison.trendUp': 'تحسن',
    'page.yearComparison.trendDown': 'تراجع',
    'page.yearComparison.trendStable': 'مستقر',
    'page.yearComparison.statusImproving': 'يتحسن',
    'page.yearComparison.statusDeclining': 'يتراجع',
    'page.yearComparison.statusStable': 'مستقر',
    'page.yearComparison.monthlyComparison': 'المقارنة الشهرية',
    'page.yearComparison.productComparison': 'مقارنة المنتجات',
    'page.yearComparison.overallSummary': 'الملخص العام',
    'page.yearComparison.month': 'الشهر',
    'page.yearComparison.current': 'الحالي',
    'page.yearComparison.previous': 'السابق',
    'page.yearComparison.emptyTitle': 'لا توجد بيانات مقارنة',
    'page.yearComparison.emptyDesc': 'اختر سنتين لمقارنة الأداء المالي.',
    'page.yearComparison.noCompanyTitle': 'لا توجد شركة نشطة',
    'page.yearComparison.noCompanyDesc': 'يرجى اختيار شركة من الشريط الجانبي قبل عرض المقارنة السنوية.',
    'page.yearComparison.costLabel': 'التكلفة',
    'page.yearComparison.marginLabel': 'الهامش',
    'page.yearComparison.revenueLabel': 'الإيرادات',
    'page.yearComparison.netProfitLabel': 'صافي الربح',

    /* Dashboard Costing Section */
    'page.dashboard.costingOverview': 'نظرة عامة على تكاليف المنتجات',
    'page.dashboard.costingOverviewDesc': 'مؤشرات تحليل التكاليف الرئيسية للمنتجات.',
    'page.dashboard.totalProductsCosted': 'المنتجات المكلفة',
    'page.dashboard.avgGrossMargin': 'متوسط هامش الربح',
    'page.dashboard.avgNetMargin': 'متوسط هامش صافي الربح',
    'page.dashboard.totalCostOfGoods': 'إجمالي تكلفة البضاعة',
    'page.dashboard.topMarginProducts': 'أفضل المنتجات هامشاً',
    'page.dashboard.lowMarginProducts': 'المنتجات بهامش منخفض',
    'page.dashboard.costBreakdown': 'تفصيل التكاليف',
    'page.dashboard.marginTrend': 'اتجاه الهوامش',
    'page.dashboard.costBreakdownByCategory': 'تفصيل التكاليف حسب الفئة',
    'page.dashboard.rawMaterialCost': 'المواد الخام',
    'page.dashboard.packagingCost': 'التعبئة',
    'page.dashboard.laborCost': 'العمالة',
    'page.dashboard.overheadCost': 'التكاليف غير المباشرة',
    'page.dashboard.warehouseCost': 'المستودع',
    'page.dashboard.freightCost': 'الشحن',
    'page.dashboard.sellingCost': 'البيع',
    'page.dashboard.viewAllProducts': 'عرض جميع المنتجات',
    'page.dashboard.costingDetails': 'تفاصيل التكلفة',

    /* Alert i18n keys */
    'alert.costing.forecastNegativeMargin.title': 'هامش ربح تنبؤي سالب',
    'alert.costing.forecastNegativeMargin.message': 'هامش الربح المتوقع للمنتج "{product}" في دورة "{cycle}" سالب عند {margin}%. الإيرادات: {revenue}، تكلفة البضاعة المباعة: {cogs}.',
    'alert.costing.forecastLowMargin.title': 'هامش ربح تنبؤي منخفض',
    'alert.costing.forecastLowMargin.message': 'هامش الربح المتوقع للمنتج "{product}" في دورة "{cycle}" أقل من المستهدف عند {margin}%.',

    /* ── Dashboard costing section ─────────────────────────────────────── */
    'page.dashboard.costingSectionTitle': 'تكاليف المنتجات وهامش الربحية',
    'page.dashboard.costingUnavailable': 'لا تتوفر بيانات التكاليف حالياً',
    'page.dashboard.costingAvgProductCost': 'متوسط تكلفة المنتج',
    'page.dashboard.costingAvgProductCostTip': 'متوسط التكلفة القياسية للمنتجات التامة الصنع',
    'page.dashboard.costingHighestCostProduct': 'المنتج الأعلى تكلفة',
    'page.dashboard.costingHighestCostProductTip': 'المنتج صاحب أعلى تكلفة تصنيع قياسية',
    'page.dashboard.costingHighCost': 'تكلفة عالية',
    'page.dashboard.costingLowestCostProduct': 'المنتج الأقل تكلفة',
    'page.dashboard.costingLowestCostProductTip': 'المنتج صاحب أدنى تكلفة تصنيع قياسية',
    'page.dashboard.costingHighestMarginProduct': 'الأعلى هامش ربح',
    'page.dashboard.costingHighestMarginProductTip': 'المنتج صاحب أعلى هامش ربح صافي',
    'page.dashboard.costingHighMargin': 'ربحية عالية',
    'page.dashboard.costingLowestMarginProduct': 'الأقل هامش ربح',
    'page.dashboard.costingLowestMarginProductTip': 'المنتج صاحب أدنى أو هامش ربح سالب',
    'page.dashboard.costingLowMargin': 'ربح متدنٍ',
    'page.dashboard.costingMaterialCost': 'تكلفة المواد الخام',
    'page.dashboard.costingMaterialCostTip': 'متوسط تكلفة المواد الخام للمنتجات',
    'page.dashboard.costingPackagingCost': 'تكلفة التعبئة والتغليف',
    'page.dashboard.costingPackagingCostTip': 'متوسط تكلفة مواد التعبئة والتغليف للمنتجات',
    'page.dashboard.costingManufacturingCost': 'تكاليف التصنيع',
    'page.dashboard.costingManufacturingCostTip': 'متوسط تكاليف التصنيع والعمالة والخدمات غير المباشرة',
    'page.dashboard.costingWastageRate': 'تكلفة الفاقد والهدر',
    'page.dashboard.costingWastageRateTip': 'متوسط نسبة الهدر والفاقد من وصفات الإنتاج',
    'page.dashboard.costingHighWaste': 'هدر مرتفع',
    'page.dashboard.costingTrendTitle': 'اتجاه متوسط تكلفة المنتج (آخر 6 أشهر)',
    'page.dashboard.costingNoTrendData': 'لا تتوفر بيانات تاريخية كافية لرسم المنحنى',
    'page.dashboard.costingAvgStandard': 'متوسط القياسي',
    'page.dashboard.costingAvgActual': 'متوسط الفعلي',
    'page.dashboard.costingTop10Profitable': 'أعلى 10 منتجات ربحية',
    'page.dashboard.costingTop10Loss': 'المنتجات الأقل ربحية / الخاسرة',
    'page.dashboard.costingNoSalesData': 'لا تتوفر بيانات مبيعات حالياً',
    'page.dashboard.costingVarianceTitle': 'نظام تتبع وتحليل الانحرافات والتكلفة',
    'page.dashboard.costingVarianceDesc': 'يقوم هذا الجزء بتحليل هيكل تكاليف المنتجات والتعبئة ومطابقتها بالتكلفة الفعلية المستخرجة من شحنات الاستيراد ومصاريف التصنيع الموزعة. يرجى الضغط على أي كرت من الكروت العلوية للانتقال مباشرة للتقرير المفصل والتتبع من مستوى المنتج حتى فواتير المواد الخام الفعلية.',

    /* Reports */
    'page.reports.title': 'التقارير والتحليلات',
    'page.reports.description': 'تشغيل تقارير ذكية في الوقت الفعلي من دفاتر الأستاذ وقوائم التصنيع والتوقعات.',
    'page.reports.financialStatements': 'القوائم المالية',
    'page.reports.performanceVariances': 'الأداء والانحرافات',
    'page.reports.operationsCosting': 'العمليات والتكاليف',
    'page.reports.filterFiscalYear': 'السنة المالية',
    'page.reports.filterMonth': 'الشهر',
    'page.reports.filterSite': 'الموقع المستهدف',
    'page.reports.filterProduct': 'رمز المنتج',
    'page.reports.filterCustomer': 'العميل',
    'page.reports.recordsRetrieved': '{n} سجل مسترد',
    'page.reports.exportCsv': 'تصدير CSV',
    'page.reports.refresh': 'تحديث',
    'page.reports.emptyTitle': 'لم يتم العثور على بنود تقرير',
    'page.reports.emptyDesc': 'قم بتعديل عوامل التصفية أو تأكد من تحميل الفعليات و فترات التوقعات.',
    'page.reports.noCompanyTitle': 'لا توجد شركة نشطة',
    'page.reports.noCompanyDesc': 'يرجى اختيار شركة من الشريط الجانبي قبل عرض التقارير.',

    /* Settings */
    'page.settings.title': 'الإعدادات',
    'page.settings.description': 'إدارة تكوين الشركة وتفضيلات الجلسة.',
    'page.settings.companyProfile': 'ملف الشركة',
    'page.settings.companyProfileDesc': 'الشركة النشطة: {name} · المعرف {id}',
    'page.settings.activeSession': 'الجلسة النشطة',
    'page.settings.activeSessionDesc': 'تفاصيل المستخدم والمؤسسة الحالية — للقراءة فقط',
    'page.settings.companyName': 'اسم الشركة',
    'page.settings.companyCode': 'كود الشركة',
    'page.settings.defaultCurrency': 'العملة الافتراضية',
    'page.settings.fiscalYearStart': 'شهر بداية السنة المالية',
    'page.settings.selectCurrency': '— اختر العملة —',
    'page.settings.companyId': 'معرف الشركة',
    'page.settings.tenantId': 'معرف المؤسسة',
    'page.settings.fullName': 'الاسم الكامل',
    'page.settings.emailAddress': 'البريد الإلكتروني',
    'page.settings.role': 'الدور',
    'page.settings.userId': 'معرف المستخدم',
    'page.settings.activeCompanyId': 'معرف الشركة النشطة',
    'page.settings.sessionDisclaimer': 'تتم إدارة تفاصيل الجلسة بواسطة نظام المصادقة ولا يمكن تعديلها هنا. لتغيير كلمة المرور أو البريد الإلكتروني، اتصل بمسؤول المؤسسة.',
    'page.settings.aiIntegration': 'تكامل الذكاء الاصطناعي',
    'page.settings.aiIntegrationDesc': 'تكوين تخطيط السيناريو والتحليل المستمد من الذكاء الاصطناعي',
    'page.settings.configureAi': 'تكوين إعدادات الذكاء الاصطناعي',
    'page.settings.discardReload': 'تجاهل وإعادة تحميل',
    'page.settings.saving': 'جارٍ الحفظ...',
    'page.settings.saveChanges': 'حفظ التغييرات',
    'page.settings.savedSuccess': 'تم تحديث ملف الشركة بنجاح.',
    'page.settings.companies': 'الشركات',
    'page.settings.users': 'المستخدمين',
    'page.settings.branches': 'الفروع',
    'page.settings.unlimited': 'غير محدود',
    'page.settings.dashboardLabel': 'لوحة التحكم',

    /* Page titles */
    'page.variance.title': 'تحليل الانحراف',
    'page.inventory.title': 'المخزون',
    'page.approvals.title': 'الموافقات',
    'page.approvals.description': 'مراجعة وإدارة طلبات الموافقة',
    'page.approvals.all': 'الجميع',
    'page.approvals.pending': 'قيد الانتظار',
    'page.approvals.approved': 'معتمد',
    'page.approvals.rejected': 'مرفوض',
    'page.approvals.refresh': 'تحديث',
    'page.approvals.entityType': 'نوع الكيان',
    'page.approvals.entityId': 'معرف الكيان',
    'page.approvals.status': 'الحالة',
    'page.approvals.requestedBy': 'قدم بواسطة',
    'page.approvals.createdAt': 'تاريخ الإنشاء',
    'page.approvals.noApprovals': 'لا توجد طلبات موافقة بعد',
    'page.approvals.noApprovalsDesc': 'لم يتم إنشاء أي طلبات موافقة بعد.',
    'page.approvals.noApprovalsFriendly': 'لا توجد طلبات موافقة بعد. قم بتقديم ميزانية أو توقع للموافقة لرؤيتها هنا.',
    'page.approvals.viewEntity': 'عرض التفاصيل',
    'page.approvals.noFilteredResults': 'لا توجد طلبات موافقة {status}.',
    'page.approvals.confirmApproval': 'تأكيد الموافقة',
    'page.approvals.rejectRequest': 'رفض الطلب',
    'page.approvals.confirmApprovalDesc': 'هل تريد الموافقة على طلب {entityType} (المعرف: {entityId})؟',
    'page.approvals.rejectRequestDesc': 'يرجى تقديم سبب رفض طلب {entityType} (المعرف: {entityId}).',
    'page.approvals.cancel': 'إلغاء',
    'page.approvals.approve': 'موافقة',
    'page.approvals.reject': 'رفض',
    'page.approvals.reasonRequired': 'السبب (مطلوب)',
    'page.approvals.rejectPlaceholder': 'اشرح سبب رفض هذا الطلب...',
    'page.approvals.commentOptional': 'تعليق (اختياري)',
    'page.approvals.commentPlaceholder': 'أضف ملاحظة...',
    'page.promotions.title': 'العروض الترويجية',
    'page.rawMaterialPrices.title': 'أسعار المواد الخام',
    'page.excelIntegration.title': 'تكامل الإكسل',
    'page.excelIntegration.description': 'ارفع ملف Excel لاستيراد البيانات تلقائياً إلى نظام ERP. التطبيق يتكيّف مع هيكل ملف Excel الخاص بك.',
    'page.excelIntegration.uploadButton': 'رفع ملف',
    'page.excelIntegration.dragDrop': 'اسحب وأفلت ملف Excel هنا، أو',
    'page.excelIntegration.browse': 'تصفح',
    'page.excelIntegration.analyzing': 'جاري تحليل هيكل الملف...',
    'page.excelIntegration.readyToImport': 'جاهز للاستيراد',
    'page.excelIntegration.importNow': 'استيراد الآن',
    'page.excelIntegration.dryRun': 'تجريبي',
    'page.excelIntegration.skipErrors': 'تخطي الصفوف التي تحتوي على أخطاء',
    'page.excelIntegration.importComplete': 'اكتمل الاستيراد',
    'page.excelIntegration.importFailed': 'فشل الاستيراد',
    'page.excelIntegration.rowsInserted': 'صفوف تم إدراجها',
    'page.excelIntegration.rowsFailed': 'صفوف فشلت',
    'page.excelIntegration.duration': 'المدة',
    'page.excelIntegration.sheetsDetected': 'أوراق مكتشفة',
    'page.excelIntegration.warnings': 'تحذيرات',
    'page.excelIntegration.noWarnings': 'لا توجد تحذيرات',
    'page.excelIntegration.errors': 'أخطاء',
    'page.excelIntegration.noErrors': 'لا توجد أخطاء',
    'page.excelIntegration.sheetName': 'اسم الورقة',
    'page.excelIntegration.module': 'وحدة ERP',
    'page.excelIntegration.rows': 'صفوف',
    'page.excelIntegration.status': 'الحالة',
    'page.excelIntegration.valid': 'صالح',
    'page.excelIntegration.invalid': 'غير صالح',
    'page.excelIntegration.duplicate': 'مكرر',
    'page.excelIntegration.unmappedModule': 'وحدة غير مربوطة',
    'page.excelIntegration.manualMapping': 'يتطلب تعيين يدوياً',
    'page.excelIntegration.backToUpload': 'العودة للرفع',
    'page.excelIntegration.templateDownloads': 'تحميل القوالب',
    'page.excelIntegration.templateWarning': 'استخدم هذا القالب بالضبط لأفضل نتائج استيراد. القوالب تتطابق مع هيكل دفتر العمل العميل مع أسماء الأوراق الصحيحة وترتيب الأعمدة وأنواع البيانات.',
    'page.excelIntegration.downloadClientWorkbook': 'تحميل قالب دفتر العمل الكامل',
    'page.excelIntegration.downloadModuleTemplate': 'تحميل قالب الوحدة',
    'page.excelIntegration.importErrorTitle': 'لا يمكن الاستيراد',
    'page.excelIntegration.importErrorSubtitle': 'بعض البيانات الأساسية المطلوبة غير مكتملة. يرجى إكمال الخطوات التالية.',
    'page.excelIntegration.downloadRequiredMaster': 'تحميل نموذج البيانات الأساسية المطلوبة',
    'page.excelIntegration.goToExcelIntegration': 'الذهاب إلى تكامل Excel',
    'page.actualImports.title': 'استيراد الفعلي',
    'page.companies.title': 'الشركات',
    'page.sites.title': 'المواقع',
    'page.units.title': 'وحدات القياس',
    'page.accounts.title': 'دليل الحسابات',
    'page.costCenters.title': 'مراكز التكلفة',
    'page.productCategories.title': 'تصنيفات المنتجات',
    'page.suppliers.title': 'الموردين',
    'page.customerSectors.title': 'قطاعات العملاء',
    'page.customerSectors.description': 'إدارة تصنيفات قطاعات العملاء.',
    'page.customerSectors.emptyTitle': 'لا توجد قطاعات بعد',
    'page.customerSectors.emptyDescription': 'أضف أول قطاع للبدء.',
    'page.customerSectors.sectorCode': 'كود القطاع',
    'page.customerSectors.sectorName': 'اسم القطاع',
    'page.customerSectors.createSector': 'إنشاء قطاع',
    'page.customerPriceLists.title': 'قوائم أسعار العملاء',
    'page.customerPriceLists.description': 'إدارة قوائم الأسعار الخاصة بالعملاء.',
    'page.customerPriceLists.emptyTitle': 'لا توجد قوائم أسعار بعد',
    'page.customerPriceLists.emptyDescription': 'أضف أول قائمة أسعار للبدء.',
    'page.customerPriceLists.priceListName': 'اسم قائمة الأسعار',
    'page.customerPriceLists.createPriceList': 'إنشاء قائمة أسعار',
    'page.customerMonthlyDiscounts.title': 'خصومات العملاء الشهرية',
    'page.customerMonthlyDiscounts.description': 'إدارة الخصومات الشهرية للعملاء.',
    'page.customerMonthlyDiscounts.emptyTitle': 'لا توجد خصومات بعد',
    'page.customerMonthlyDiscounts.emptyDescription': 'أضف أول خصم للبدء.',
    'page.customerMonthlyDiscounts.createDiscount': 'إنشاء خصم',
    'page.sectorMonthlyDiscounts.title': 'خصومات القطاعات الشهرية',
    'page.sectorMonthlyDiscounts.description': 'إدارة الخصومات الشهرية لقطاعات العملاء.',
    'page.sectorMonthlyDiscounts.emptyTitle': 'لا توجد خصومات بعد',
    'page.sectorMonthlyDiscounts.emptyDescription': 'أضف أول خصم للبدء.',
    'page.sectorMonthlyDiscounts.createDiscount': 'إنشاء خصم',
    'page.customers.title': 'العملاء',
    'page.products.title': 'المنتجات',
    'page.materials.title': 'المواد الخام',
    'page.bomRecipes.title': 'وصفات التصنيع',
    'page.kpiTargets.title': 'مستهدفات الأداء',
    'page.notificationRules.title': 'قواعد الإشعارات',
    'page.auditLogs.title': 'سجل التدقيق',
    'page.users.title': 'المستخدمين',
    'page.tenants.title': 'المؤسسات',
    'page.tenants.description': 'إدارة مؤسسات النظام والتكوين متعدد المؤسسات.',
    'page.tenants.emptyTitle': 'لا توجد مؤسسات بعد',
    'page.tenants.emptyDescription': 'أنشئ أول مؤسسة للبدء.',
    'page.tenants.createTenant': 'إنشاء مؤسسة',
    'page.tenants.editTenant': 'تعديل المؤسسة',
    'page.tenants.tenantName': 'اسم المؤسسة',
    'page.tenants.slug': 'الاسم المختصر',
    'page.tenants.slugPlaceholder': 'مثال: acme-corp',
    'page.tenants.deleteConfirmMsg': 'هل أنت متأكد من حذف هذه المؤسسة؟ لا يمكن التراجع عن هذا الإجراء.',
    'page.tenants.accessDenied': 'تم رفض الوصول',
    'page.tenants.accessDeniedDesc': 'يتطلب صلاحية المدير العام للوصول إلى إدارة المؤسسات.',
    'page.roles.title': 'الأدوار',
    'page.roles.description': 'إدارة أدوار النظام وصلاحياتها.',
    'page.roles.emptyTitle': 'لا توجد أدوار بعد',
    'page.roles.emptyDescription': 'أنشئ أول دور للبدء.',
    'page.roles.createRole': 'إنشاء دور',
    'page.roles.editRole': 'تعديل الدور',
    'page.roles.roleName': 'اسم الدور',
    'page.roles.permissions': 'الصلاحيات',
    'page.roles.permissionsPlaceholder': '{"users": ["read", "write"], "budgets": ["read"]}',
    'page.roles.usersCount': 'المستخدمين',
    'page.roles.deleteConfirmMsg': 'هل أنت متأكد من حذف هذا الدور؟ لا يمكن التراجع عن هذا الإجراء.',
    'page.roles.accessDenied': 'تم رفض الوصول',
    'page.roles.accessDeniedDesc': 'يتطلب صلاحية المدير العام للوصول إلى إدارة الأدوار.',
    'page.exchangeRates.title': 'أسعار الصرف',
    'page.connections.title': 'الاتصالات',
    'page.importMappings.title': 'تعيينات الاستيراد',
    'page.productionPlanning.title': 'تخطيط الإنتاج',
    'page.headcountPlans.title': 'خطط التوظيف',
    'page.modules.title': 'الوحدات',
    'page.notifications.title': 'الإشعارات',
    'page.notifications.inboxTab': 'صندوق الإشعارات',
    'page.notifications.rulesTab': 'قواعد التنبيهات',
    'page.notifications.description': 'إشعارات النظام وتحذيرات الامتثال.',
    'page.notifications.emptyTitle': 'صندوق الإشعارات نظيف!',
    'page.notifications.emptyDescription': 'لا توجد إشعارات جديدة. كل شيء ضمن الحدود الطبيعية.',

    'page.notifications.alerts': 'التنبيهات',
    'page.notifications.markAllRead': 'تعليم الكل كمقروء',
    'page.notifications.archive': 'أرشفة',
    'page.notifications.unreadCount': '{count} غير مقروء',
    'page.notifications.noAlerts': 'لا توجد تنبيهات',
    'page.notifications.noAlertsDesc': 'كل شيء على ما يرام! لا توجد تنبيهات نشطة حالياً.',
    'page.notifications.alertLow': 'منخفض',
    'page.notifications.alertMedium': 'متوسط',
    'page.notifications.alertHigh': 'عالي',
    'page.notifications.alertCritical': 'حرج',
    'page.notifications.categoryBudget': 'الميزانية',
    'page.notifications.categoryInventory': 'المخزون',
    'page.notifications.categoryApproval': 'الموافقات',
    'page.notifications.categoryImport': 'الاستيراد',
    'page.notifications.categoryExchange': 'أسعار الصرف',
    'page.notifications.categorySystem': 'النظام',
    'page.notifications.categoryProduction': 'الإنتاج',
    'page.notifications.categoryForecast': 'التوقعات',
    'page.notifications.filterAll': 'الكل',
    'page.notifications.filterUnread': 'غير مقروء',
    'page.notifications.filterRead': 'مقروء',
    'page.notifications.filterArchived': 'مؤرشف',
    'page.notifications.viewAlerts': 'عرض التنبيهات',
    'page.notifications.markRead': 'تعليم كمقروء',
    'page.notifications.delete': 'حذف',
    'page.notifications.selectAll': 'تحديد الكل',
    'page.notifications.deselectAll': 'إلغاء التحديد',
    'page.notifications.selectedCount': '{count} محدد',
    'page.notifications.markSelectedRead': 'تعليم كمقروء',
    'page.notifications.archiveSelected': 'أرشفة',
    'page.notifications.deleteSelected': 'حذف',
    'page.notifications.bulkDeleteConfirm': 'هل أنت متأكد من حذف {count} تنبيه(ات)؟ لا يمكن التراجع عن هذا الإجراء.',
    'page.notifications.groupToday': 'اليوم',
    'page.notifications.groupYesterday': 'أمس',
    'page.notifications.groupThisWeek': 'هذا الأسبوع',
    'page.notifications.groupEarlier': 'سابقاً',
    'page.notifications.notificationsCount': '{count} إشعارات',

    /* Actual Imports */
    'page.actualImports.description': 'استيراد معاملات المحاسبة من ERP أو جداول البيانات.',
    'page.actualImports.importButton': 'استيراد الفعلي',
    'page.actualImports.searchPlaceholder': 'بحث في الواردات...',
    'page.actualImports.colTypeSource': 'النوع / المصدر',
    'page.actualImports.colPeriodCover': 'تغطية الفترة',
    'page.actualImports.colUploadedAt': 'تاريخ الرفع',
    'page.actualImports.emptyTitle': 'لم يتم استيراد بيانات',
    'page.actualImports.emptyDesc': 'ابدأ بلصق صفوف المعاملات لتعيين النفقات والمبيعات الفعلية.',
    'page.actualImports.detailTitle': 'استيراد #{id}',
    'page.actualImports.cardImportTypeSource': 'نوع الاستيراد / المصدر',
    'page.actualImports.cardImportPeriod': 'فترة الاستيراد',
    'page.actualImports.cardUploadedDate': 'تاريخ الرفع',
    'page.actualImports.cardLinesImported': 'البنود المستوردة',
    'page.actualImports.verifyFinalize': 'التحقق والإنهاء:',
    'page.actualImports.runValidation': 'تشغيل فحص التحقق',
    'page.actualImports.postLedgerLines': 'ترحيل قيود الأستاذ',
    'page.actualImports.linesPosted': 'تم ترحيل البنود إلى الأستاذ. المعاملة مقفلة.',
    'page.actualImports.validationErrorLog': 'سجل أخطاء التحقق',
    'page.actualImports.importedLines': 'بنود الفعلي المستوردة',
    'page.actualImports.noLines': 'لم يتم تحميل بنود',
    'page.actualImports.noLinesDesc': 'لم يتم تحميل عناصر صالحة في دورة الاستيراد هذه.',
    'page.actualImports.lineDate': 'التاريخ',
    'page.actualImports.lineAccount': 'الحساب',
    'page.actualImports.lineSite': 'الموقع',
    'page.actualImports.lineCC': 'مركز التكلفة',
    'page.actualImports.lineDimension': 'البعد',
    'page.actualImports.lineRefNo': 'رقم المرجع',
    'page.actualImports.lineQty': 'الكمية',
    'page.actualImports.linePrice': 'السعر',
    'page.actualImports.lineAmount': 'المبلغ',
    'page.actualImports.codePrefix': 'الكود: {code}',
    'page.actualImports.wizardTitle': 'استيراد بيانات الأستاذ الفعلية',
    'page.actualImports.wizardDesc': 'تكوين استيراد الأستاذ الفعلي ولصق خلايا جدول البيانات.',
    'page.actualImports.step1Label': 'إعداد المصدر',
    'page.actualImports.step2Label': 'لصق بيانات الأستاذ',
    'page.actualImports.step3Label': 'معاينة ورفع',
    'page.actualImports.sourceSystem': 'النظام المصدر',
    'page.actualImports.importType': 'نوع الاستيراد',
    'page.actualImports.periodFrom': 'من فترة',
    'page.actualImports.periodTo': 'إلى فترة',
    'page.actualImports.mappingTemplate': 'قالب التعيين',
    'page.actualImports.selectTemplate': 'اختر قالبًا...',
    'page.actualImports.nextPasteData': 'التالي: لصق البيانات',
    'page.actualImports.orUploadCsv': 'أو رفع ملف CSV مباشرة',
    'page.actualImports.pastedGridCells': 'خلايا الجدول الملصقة (مفصولة بعلامة تبويب أو فاصلة، تشمل الرؤوس)',
    'page.actualImports.csvPlaceholder': 'مثال:\nAccount Code,Amount,Date,Reference\n6010,4500,2025-01-12,REF-001',
    'page.actualImports.backSetup': 'رجوع: الإعداد',
    'page.actualImports.nextPreview': 'التالي: معاينة التعيين',
    'page.actualImports.previewRow': 'الصف',
    'page.actualImports.previewAccountId': 'معرف الحساب',
    'page.actualImports.previewAmount': 'المبلغ',
    'page.actualImports.previewDate': 'التاريخ',
    'page.actualImports.previewStatus': 'الحالة / سجل الأخطاء',
    'page.actualImports.analyzingSchema': 'تحليل المخطط وترجمات التعيين...',
    'page.actualImports.resolved': 'تم الحل',
    'page.actualImports.noPreviewResolved': 'لم يتم حل بنود المعاينة. تحقق من قالب التعيين.',
    'page.actualImports.uploadValidate': 'رفع وتحقق',
    'page.actualImports.backPasteData': 'رجوع: لصق البيانات',
    'page.actualImports.previewResolution': 'دقة المعاينة ({valid} / {total} صالح)',
    'page.actualImports.deleteConfirm': 'هل أنت متأكد من حذف هذا الاستيراد؟ ستتم إزالة البنود الملصقة. لا يمكن التراجع عن هذا.',
    'page.actualImports.backToList': 'رجوع إلى القائمة',
    'page.actualImports.retrieving': 'جاري استرداد الواردات الفعلية...',
    'page.actualImports.fetchFailed': 'فشل في جلب الواردات الفعلية.',
    'page.actualImports.validateFailed': 'فشل التحقق.',
    'page.actualImports.validateSuccess': 'اكتمل التحقق بنجاح.',
    'page.actualImports.postSuccess': 'تم ترحيل بنود الأستاذ بنجاح.',
    'page.actualImports.deleteSuccess': 'تم حذف استيراد الفعلي بنجاح.',
    'page.actualImports.importCreated': 'تم إنشاء استيراد الفعلي بنجاح.',
    'page.actualImports.fileLoaded': 'تم تحميل {name} بنجاح.',
    'page.actualImports.noCompanyDesc': 'يرجى اختيار شركة من الشريط الجانبي قبل استيراد البيانات الفعلية.',
    'page.actualImports.pasteValidationError': 'تأكد من لصق صفوف جدول بيانات صالحة.',
    'page.actualImports.noMappingDesc': 'لم يتم العثور على قالب تعيين. يخبر قالب التعيين النظام بكيفية مطابقة أعمدة جدول البيانات مع الحقول المالية (الحساب، المبلغ، التاريخ).',
    'page.actualImports.mappingFieldsHint': 'حقول التعيين المطلوبة: رمز الحساب، التاريخ/الفترة، المبلغ. اختيارية: مدين/دائن، موقع، مركز تكلفة، منتج، خام، عميل، وصف، مرجع.',
    'page.actualImports.createDefaultMapping': 'إنشاء قالب تعيين Excel افتراضي',
    'page.actualImports.mappingCreated': 'تم إنشاء قالب التعيين الافتراضي بنجاح.',
    'page.actualImports.mappingCreateFailed': 'فشل إنشاء قالب التعيين.',

    /* Audit Logs */
    'page.auditLogs.description': 'سجل امتثال للقراءة فقط لجميع حسابات النماذج وحفظ السيناريوهات وتعديلات الأستاذ اليدوية',
    'page.auditLogs.searchFilter': 'بحث في الوصف / معرف المستخدم',
    'page.auditLogs.searchPlaceholder': 'بحث بالكلمات المفتاحية...',
    'page.auditLogs.entityType': 'نوع الكيان',
    'page.auditLogs.action': 'الإجراء',
    'page.auditLogs.allEntities': 'كل الكيانات',
    'page.auditLogs.allActions': 'كل الإجراءات',
    'page.auditLogs.recordsTracked': '{n} سجل متتبع',
    'page.auditLogs.refreshLogs': 'تحديث السجلات',
    'page.auditLogs.emptyTitle': 'لم يتم استرداد سجلات',
    'page.auditLogs.emptyDesc': 'اضبط كلمات البحث أو مرشحات الكيان.',
    'page.auditLogs.colTimestamp': 'الطابع الزمني',
    'page.auditLogs.colOperator': 'المشغل',
    'page.auditLogs.colAction': 'الإجراء',
    'page.auditLogs.colEntityType': 'نوع الكيان',
    'page.auditLogs.colEntityId': 'معرف الكيان',
    'page.auditLogs.colIpAddress': 'عنوان IP',
    'page.auditLogs.viewDiff': 'عرض الفرق',
    'page.auditLogs.modalTitle': 'عرض تفاصيل سجل التدقيق',
    'page.auditLogs.logRecordId': 'معرف سجل التدقيق',
    'page.auditLogs.operator': 'المشغل',
    'page.auditLogs.ipAddress': 'عنوان IP',
    'page.auditLogs.timestamp': 'الطابع الزمني',
    'page.auditLogs.userLabel': 'المستخدم #{id}',
    'page.auditLogs.system': 'النظام',
    'page.auditLogs.oldValues': 'قبل التغيير (القيم القديمة)',
    'page.auditLogs.newValues': 'بعد التغيير (القيم الجديدة)',
    'page.auditLogs.noOldValues': 'لا توجد سمات مسجلة (عملية إنشاء)',
    'page.auditLogs.noNewValues': 'لا توجد سمات مسجلة (عملية حذف)',
    'page.auditLogs.closeDetail': 'إغلاق التفاصيل',
    'page.auditLogs.noCompanyDesc': 'يرجى اختيار شركة من الشريط الجانبي قبل عرض سجلات التدقيق.',
    'page.auditLogs.fetchFailed': 'فشل في استرداد سجلات التدقيق.',
    'page.auditLogs.fetching': 'جاري جلب سجل التدقيق...',
    'page.auditLogs.noCompanyTitle': 'لا توجد شركة نشطة',

    /* Import Modal */
    'component.importModal.title': 'استيراد {module}',
    'component.importModal.howItWorks': 'كيف يعمل',
    'component.importModal.instruction1': 'قم بتنزيل القالب أدناه',
    'component.importModal.instruction2': 'املأ بياناتك باتباع رؤوس الأعمدة',
    'component.importModal.instruction3': 'قم برفع الملف المكتمل',
    'component.importModal.instruction4': 'معاينة والتحقق — أصلح أي أخطاء تظهر',
    'component.importModal.instruction5': 'انقر "استيراد الصفوف الصالحة" للتنفيذ',
    'component.importModal.downloadTemplate': 'تنزيل القالب النموذجي',
    'component.importModal.uploadFile': 'رفع ملف CSV أو Excel',
    'component.importModal.dragDrop': 'اسحب وأفلت أو انقر لاختيار ملف .csv أو .xlsx',
    'component.importModal.validatePreview': 'تحقق ومعاينة',
    'component.importModal.validCount': '{n} صالح',
    'component.importModal.errorCount': '{n} مع أخطاء',
    'component.importModal.clearReUpload': 'مسح وإعادة الرفع',
    'component.importModal.status': 'الحالة',
    'component.importModal.importRows': 'استيراد {n} صف صالح',
    'component.importModal.previewFailed': 'فشلت المعاينة.',
    'component.importModal.importFailed': 'فشل الاستيراد.',
    'component.importModal.downloadFailed': 'فشل تنزيل القالب.',
    'component.importModal.noValidRows': 'لا توجد صفوف صالحة للاستيراد.',
    'component.importModal.importSuccess': 'تم استيراد {count} سجل بنجاح.',
    'component.importModal.noCommit': 'اكتمل الاستيراد، ولكن لم يتم تنفيذ أي سجلات.',
    'component.importModal.rowFail': 'فشل {n} صف.',
    'component.importModal.progressValidating': 'جارٍ التحقق...',
    'component.importModal.progressUploading': 'جارٍ الرفع...',
    'component.importModal.progressComplete': 'مكتمل',
    'component.importModal.rowSummary': '{valid} صالح، {invalid} غير صالح، {total} إجمالي',
    'component.importModal.downloadErrors': 'تنزيل ملف الأخطاء',
    'component.importModal.downloadSkipped': 'تنزيل الصفوف المتجاوزة',
    'component.importModal.workbookType': 'نوع دفتر العمل',
    'component.importModal.salesAnalysis': 'تحليل المبيعات',
    'component.importModal.planningCosting': 'التخطيط و التكلفة',
    'component.importModal.sheetsFound': 'تم العثور على {n} ورقة(ورق)',
    'component.importModal.autoCreatePlan': 'إنشاء البيانات المفقودة تلقائياً',
    'component.importModal.autoCreateUnits': '{n} وحدة(وحدات)',
    'component.importModal.autoCreateSites': '{n} موقع(مواقع)',
    'component.importModal.autoCreateCategories': '{n} فئة(فئات)',
    'component.importModal.autoCreateProducts': '{n} منتج(منتجات)',
    'component.importModal.autoCreateMaterials': '{n} مادة(مواد)',
    'component.importModal.autoCreateCostCenters': '{n} مركز تكلفة(مراكز)',
    'component.importModal.autoCreateAccounts': '{n} حساب(حسابات)',
    'component.importModal.sheetResult': '{name}: تم استيراد {imported} صف',
    'component.importModal.sheetImported': 'تم الاستيراد',
    'component.importModal.sheetSkipped': 'تم التخطي',
    'component.importModal.importingSheet': 'جارٍ استيراد {name}...',
    'component.importModal.importSheetProgress': 'الورقة {current} من {total}',
    'component.importModal.cancelImport': 'إلغاء الاستيراد',
    'component.importModal.importComplete': 'اكتمل الاستيراد',
    'component.importModal.statSuccess': 'تم استيراد {n} صف بنجاح',
    'component.importModal.statFailed': 'فشل {n} صف',
    'component.importModal.statSkipped': 'تم تجاوز {n} صف (مكرر)',
    'component.importModal.statTime': 'الوقت المستغرق: {s} ثانية',
    'component.importModal.close': 'إغلاق',
    'component.importModal.fileName': 'تم تحميل {name} بنجاح.',
    'component.importModal.importPartial': 'اكتمل الاستيراد الجزئي. تم تنفيذ {completed} من أصل {total} دفعة.',
    'component.importModal.statCommitFailed': 'فشل تنفيذ {n} صف',
    'component.importModal.statUnprocessed': '{n} صف غير معالج',
    'component.importModal.statCompletedBatches': 'اكتملت {n} دفعة',
    'component.importModal.retryRemaining': 'إعادة محاولة {n} صف متبقي',
    'component.importModal.statValidationFailed': 'فشل التحقق من {n} صف',

    /* Auth */
    'auth.signInTitle': 'تسجيل الدخول إلى حسابك',
    'auth.signInSubtitle': 'أدخل بيانات الاعتماد الخاصة بك للوصول إلى المنصة',
    'auth.noAccount': 'ليس لديك حساب؟',
    'auth.forgotPassword': 'نسيت كلمة المرور؟',
    'auth.invalidCredentials': 'بيانات الاعتماد غير صالحة. يرجى التحقق من معرف المؤسسة والبريد الإلكتروني وكلمة المرور.',

    /* Companies page */
    'page.companies.description': 'إدارة الشركات في مؤسستك',
    'page.companies.addCompany': 'إضافة شركة',
    'page.companies.selectCompanyCallout': 'اختر شركة',
    'page.companies.selectCompanyCalloutDesc': 'انقر على زر {action} بجانب الشركة التي تريد العمل بها.',
    'page.companies.emptyTitle': 'لا توجد شركات بعد',
    'page.companies.emptyDescription': 'أضف شركتك الأولى للبدء.',
    'page.companies.loading': 'جارٍ تحميل الشركات...',
    'page.companies.fiscalYearStart': 'بداية السنة المالية',
    'page.companies.editTitle': 'تعديل الشركة',
    'page.companies.createTitle': 'شركة جديدة',
    'page.companies.companyName': 'اسم الشركة',
    'page.companies.fiscalYearMonth': 'بداية السنة المالية (الشهر)',
    'page.companies.createCompany': 'إنشاء شركة',
    'page.companies.saveChanges': 'حفظ التغييرات',
    'page.companies.deleteConfirmMsg': 'لا يمكن التراجع عن هذا الإجراء. هل أنت متأكد من حذف هذه الشركة؟',
    'page.companies.deletedSuccess': 'تم حذف الشركة بنجاح.',
    'page.companies.deleteFailed': 'فشل حذف الشركة.',
    'page.companies.unexpectedDeleteError': 'حدث خطأ غير متوقع أثناء حذف الشركة.',
    'page.companies.wizardTitle': 'إنشاء شركة جديدة',
    'page.companies.wizardDesc': 'إعداد شركتك في بضع خطوات',
    'page.companies.step1Label': 'معلومات الشركة',
    'page.companies.step2Label': 'العملة',
    'page.companies.step3Label': 'السنة المالية',
    'page.companies.step4Label': 'الوحدات الافتراضية',
    'page.companies.step5Label': 'الحسابات الافتراضية',
    'page.companies.step6Label': 'مراجعة وإنشاء',
    'page.companies.industryType': 'نوع النشاط',
    'page.companies.taxNumber': 'الرقم الضريبي',
    'page.companies.defaultUnits': 'الوحدات الافتراضية',
    'page.companies.defaultAccounts': 'الحسابات الافتراضية',
    'page.companies.defaultChartOfAccounts': 'دليل الحسابات الافتراضي',
    'page.companies.createDefaultUnits': 'إنشاء وحدات قياس افتراضية',
    'page.companies.createDefaultAccounts': 'إنشاء دليل حسابات افتراضي',
    'page.companies.accountCategories': 'فئات الحسابات',
    'page.companies.preview': 'معاينة',
    'page.companies.review': 'مراجعة',

    /* Exchange rates page */
    'page.exchangeRates.description': 'إدارة أسعار الصرف لتحويل العملات والتقارير',
    'page.exchangeRates.fromCurrency': 'من عملة',
    'page.exchangeRates.toCurrency': 'إلى عملة',
    'page.exchangeRates.exchangeRate': 'سعر الصرف',
    'page.exchangeRates.effectiveDate': 'تاريخ السريان',
    'page.exchangeRates.source': 'المصدر',
    'page.exchangeRates.addRate': 'إضافة سعر',
    'page.exchangeRates.syncUsd': 'مزامنة سعر USD (API)',
    'page.exchangeRates.syncSuccess': 'تمت مزامنة سعر USD بنجاح بسعر {rate} EGP.',
    'page.exchangeRates.syncSuccessScenario': 'تمت مزامنة سعر USD بنجاح بسعر {rate} EGP. تم إنشاء سيناريو محاكاة تلقائياً!',
    'page.exchangeRates.syncFailed': 'فشلت مزامنة سعر USD.',
    'page.exchangeRates.emptyTitle': 'لم يتم تعيين أسعار صرف',
    'page.exchangeRates.emptyDesc': 'أضف أسعار صرف لدعم التوقعات المالية متعددة العملات.',
    'page.exchangeRates.saveChanges': 'حفظ التغييرات',

    /* Raw material prices page */
    'page.rawMaterialPrices.description': 'تتبع أسعار شراء المواد الخام بمرور الوقت',
    'page.rawMaterialPrices.materialName': 'اسم المادة',
    'page.rawMaterialPrices.price': 'السعر',
    'page.rawMaterialPrices.priceDate': 'تاريخ السعر',
    'page.rawMaterialPrices.source': 'المصدر',
    'page.rawMaterialPrices.material': 'المادة',
    'page.rawMaterialPrices.selectMaterial': 'اختر مادة...',
    'page.rawMaterialPrices.addPrice': 'إضافة سعر',
    'page.rawMaterialPrices.emptyTitle': 'لم يتم تسجيل أسعار مواد خام',
    'page.rawMaterialPrices.emptyDesc': 'أضف سجلات أسعار لتتبع اتجاهات تكلفة المواد الخام.',
    'page.rawMaterialPrices.saveChanges': 'حفظ التغييرات',

    /* Sites page */
    'page.sites.description': 'إدارة الفروع والمصانع والمستودعات والمكاتب',
    'page.sites.siteName': 'اسم الموقع',
    'page.sites.type': 'النوع',
    'page.sites.status': 'الحالة',
    'page.sites.region': 'المنطقة',
    'page.sites.address': 'العنوان',
    'page.sites.create': 'إنشاء موقع',
    'page.sites.emptyTitle': 'لا توجد مواقع بعد',
    'page.sites.emptyDesc': 'أضف موقعك الأول للبدء.',
    'page.sites.saveChanges': 'حفظ التغييرات',

    /* Units page */
    'page.units.description': 'وحدات القياس المستخدمة عبر المنتجات والمواد',
    'page.units.unitName': 'اسم الوحدة',
    'page.units.symbol': 'الرمز',
    'page.units.create': 'إنشاء وحدة',
    'page.units.emptyTitle': 'لا توجد وحدات بعد',
    'page.units.emptyDesc': 'أضف وحدات قياس مثل كجم، لتر، أو قطعة.',
    'page.units.saveChanges': 'حفظ التغييرات',

    /* Accounts page */
    'page.accounts.description': 'دليل الحسابات للتخطيط المالي',
    'page.accounts.accountCode': 'كود الحساب',
    'page.accounts.accountName': 'اسم الحساب',
    'page.accounts.accountType': 'نوع الحساب',
    'page.accounts.parentId': 'معرف الحساب الأب (اختياري)',
    'page.accounts.create': 'إنشاء حساب',
    'page.accounts.emptyTitle': 'لا توجد حسابات بعد',
    'page.accounts.emptyDesc': 'قم بإعداد دليل الحسابات الخاص بك لبدء إعداد الميزانية.',
    'page.accounts.saveChanges': 'حفظ التغييرات',

    /* Cost centers page */
    'page.costCenters.description': 'مراكز التكلفة التنظيمية للتخصيص المالي',
    'page.costCenters.siteId': 'معرف الموقع',
    'page.costCenters.siteIdOptional': 'معرف الموقع (اختياري)',
    'page.costCenters.parentId': 'معرف مركز التكلفة الأب (اختياري)',
    'page.costCenters.create': 'إنشاء مركز تكلفة',
    'page.costCenters.emptyTitle': 'لا توجد مراكز تكلفة بعد',
    'page.costCenters.emptyDesc': 'أضف مراكز تكلفة لتخصيص الميزانيات والمصروفات.',
    'page.costCenters.saveChanges': 'حفظ التغييرات',

    /* Product categories page */
    'page.productCategories.description': 'تصنيف هرمي للمنتجات',
    'page.productCategories.categoryName': 'اسم التصنيف',
    'page.productCategories.parentId': 'معرف التصنيف الأب (اختياري)',
    'page.productCategories.create': 'إنشاء تصنيف',
    'page.productCategories.emptyTitle': 'لا توجد تصنيفات بعد',
    'page.productCategories.emptyDesc': 'أضف تصنيفات لتنظيم منتجاتك.',
    'page.productCategories.saveChanges': 'حفظ التغييرات',

    /* Suppliers page */
    'page.suppliers.description': 'إدارة موردي المواد والخدمات',
    'page.suppliers.supplierCode': 'كود المورد',
    'page.suppliers.supplierName': 'اسم المورد',
    'page.suppliers.contactEmail': 'البريد الإلكتروني للاتصال',
    'page.suppliers.contactPhone': 'هاتف الاتصال',
    'page.suppliers.create': 'إنشاء مورد',
    'page.suppliers.emptyTitle': 'لا توجد موردين بعد',
    'page.suppliers.emptyDesc': 'أضف موردين لربطهم بالمواد وأوامر الشراء الخاصة بك.',
    'page.suppliers.saveChanges': 'حفظ التغييرات',

    /* Production Planning */
    'page.productionPlanning.description': 'خطط للإنتاج عن طريق تحليل بنود خطة المبيعات إلى متطلبات هيكل المنتج.',
    'page.productionPlanning.lockedTitle': 'تخطيط الإنتاج مقفول',
    'page.productionPlanning.lockedDescription': 'تخطيط الإنتاج وتحليل هيكل المنتج متاحان في باقات الأعمال والمؤسسات.',
    'page.productionPlanning.salesPlanLines': 'بنود خطة المبيعات',
    'page.productionPlanning.addProduct': 'إضافة منتج',
    'page.productionPlanning.product': 'المنتج',
    'page.productionPlanning.quantity': 'الكمية',
    'page.productionPlanning.selectProduct': 'اختر منتجاً…',
    'page.productionPlanning.removeLine': 'إزالة البند',
    'page.productionPlanning.runBomExplosion': 'تشغيل تحليل هيكل المنتج',
    'page.productionPlanning.explosionResults': 'نتائج التحليل',
    'page.productionPlanning.saveAsPlan': 'حفظ كخطة إنتاج',
    'page.productionPlanning.grandTotal': 'الإجمالي الكلي',
    'page.productionPlanning.allProductionCosts': 'جميع تكاليف الإنتاج',
    'page.productionPlanning.materialCost': 'تكلفة المواد',
    'page.productionPlanning.laborCost': 'تكلفة العمالة',
    'page.productionPlanning.overheadCost': 'التكاليف العامة',
    'page.productionPlanning.totalWastage': 'إجمالي الهدر',
    'page.productionPlanning.materialWastage': 'هدر المواد والوصفات',
    'page.productionPlanning.totalQty': 'الكمية الإجمالية',
    'page.productionPlanning.unitsPlanned': 'الوحدات المخططة',
    'page.productionPlanning.capacityUtilization': 'استغلال الطاقة',
    'page.productionPlanning.capacityThreshold': 'حد الطاقة الإنتاجية 50,000 وحدة',
    'page.productionPlanning.productsTab': 'المنتجات',
    'page.productionPlanning.materialsTab': 'المواد',
    'page.productionPlanning.noProductsMatch': 'لا توجد منتجات تطابق وصفات هيكل المنتج النشطة.',
    'page.productionPlanning.noMaterialsFound': 'لم يتم العثور على متطلبات مواد.',
    'page.productionPlanning.totalCost': 'التكلفة الإجمالية',
    'page.productionPlanning.wastageCost': 'تكلفة الهدر',
    'page.productionPlanning.material': 'المادة',
    'page.productionPlanning.requiredQty': 'الكمية المطلوبة',
    'page.productionPlanning.wastageQty': 'كمية الهدر',
    'page.productionPlanning.unitPrice': 'سعر الوحدة',
    'page.productionPlanning.totals': 'الإجماليات',
    'page.productionPlanning.savePlanModalTitle': 'حفظ خطة الإنتاج',
    'page.productionPlanning.targetFactorySite': 'المصنع / الموقع المستهدف',
    'page.productionPlanning.selectSite': 'اختر موقعاً…',
    'page.productionPlanning.fiscalYear': 'السنة المالية',
    'page.productionPlanning.targetMonth': 'الشهر المستهدف',
    'page.productionPlanning.sku': 'رمز المنتج',
    'page.productionPlanning.version': 'الإصدار',
    'page.productionPlanning.qty': 'الكمية',

    /* Headcount Plans */
    'page.headcount.title': 'خطط التوظيف',
    'page.headcount.description': 'توقع مستويات القوى العاملة وخطط عدد الموظفين عبر الأقسام.',
    'page.headcount.selectBudgetCycle': 'اختر دورة الميزانية…',
    'page.headcount.addPosition': 'إضافة وظيفة',
    'page.headcount.totalPositions': 'إجمالي الوظائف',
    'page.headcount.totalWorkforceCost': 'إجمالي تكلفة القوى العاملة',
    'page.headcount.departmentsConfigured': 'الأقسام المكونة',
    'page.headcount.workforceBudgetTable': 'جدول ميزانية القوى العاملة',
    'page.headcount.costByDepartment': 'التكلفة حسب القسم',
    'page.headcount.monthlyDistribution': 'التوزيع الشهري',
    'page.headcount.month': 'الشهر',
    'page.headcount.noCycleSelected': 'لم يتم اختيار دورة',
    'page.headcount.noCycleSelectedDesc': 'اختر دورة ميزانية من القائمة العلوية لعرض خطط التوظيف.',
    'page.headcount.editPosition': 'تعديل الوظيفة',
    'page.headcount.addNewPosition': 'إضافة وظيفة جديدة',
    'page.headcount.jobTitle': 'المسمى الوظيفي',
    'page.headcount.department': 'القسم',
    'page.headcount.employmentType': 'نوع التوظيف',
    'page.headcount.planningMonth': 'شهر التخطيط (1-12)',
    'page.headcount.headcount': 'عدد الموظفين',
    'page.headcount.monthlyBasicSalary': 'الراتب الأساسي الشهري',
    'page.headcount.monthlyAllowances': 'البدلات الشهرية',
    'page.headcount.socialInsurance': 'التأمينات الاجتماعية',
    'page.headcount.siteOptional': 'الموقع (اختياري)',
    'page.headcount.costCenterOptional': 'مركز التكلفة (اختياري)',
    'page.headcount.none': 'لا يوجد',
    'page.headcount.positionUpdated': 'تم تحديث الوظيفة بنجاح.',
    'page.headcount.positionAdded': 'تم إضافة الوظيفة بنجاح.',
    'page.headcount.positionDeleted': 'تم حذف الوظيفة بنجاح.',
    'page.headcount.type': 'النوع',
    'page.headcount.count': 'العدد',
    'page.headcount.basic': 'أساسي',
    'page.headcount.totalCost': 'التكلفة الإجمالية',
    'page.headcount.deleteConfirmMsg': 'هل أنت متأكد من حذف هذه الوظيفة؟',
    'page.headcount.allSites': 'جميع المواقع',

    /* Inventory */
    'page.inventory.description': 'مراقبة أرصدة المخزون والتغطية والمواد بطيئة الحركة.',
    'page.inventory.recordSnapshot': 'تسجيل لقطة',
    'page.inventory.totalItemsInStock': 'إجمالي العناصر في المخزون',
    'page.inventory.avgStockCoverage': 'متوسط تغطية المخزون',
    'page.inventory.lowStockAlerts': 'تنبيهات انخفاض المخزون (أقل من 15 يوم)',
    'page.inventory.coverageAnalysis': 'تحليل التغطية',
    'page.inventory.slowMovingWarning': 'تحذير بطيء الحركة',
    'page.inventory.snapshotsLog': 'سجل اللقطات',
    'page.inventory.noCoverageData': 'لا توجد بيانات تغطية',
    'page.inventory.noCoverageDataDesc': 'سيظهر تحليل التغطية هنا بعد تسجيل اللقطات.',
    'page.inventory.noSlowMoving': 'لا توجد مواد بطيئة الحركة',
    'page.inventory.noSlowMovingDesc': 'لم يتم اكتشاف عناصر مخزون بطيئة الحركة.',
    'page.inventory.noSnapshots': 'لم يتم تسجيل لقطات',
    'page.inventory.noSnapshotsDesc': 'سجل أول لقطة مخزون لبدء التتبع.',
    'page.inventory.siteWarehouse': 'الموقع / المخزن',
    'page.inventory.itemName': 'اسم العنصر',
    'page.inventory.skuCode': 'رمز SKU',
    'page.inventory.type': 'النوع',
    'page.inventory.qtyOnHand': 'الكمية المتاحة',
    'page.inventory.value': 'القيمة (ج.م)',
    'page.inventory.avgDailyOutflow': 'متوسط التدفق اليومي',
    'page.inventory.coverageDays': 'أيام التغطية',
    'page.inventory.riskLevel': 'مستوى المخاطرة',
    'page.inventory.date': 'التاريخ',
    'page.inventory.siteCol': 'الموقع',
    'page.inventory.product': 'المنتج',
    'page.inventory.material': 'المادة',
    'page.inventory.qtyRecorded': 'الكمية المسجلة',
    'page.inventory.valuation': 'التقييم (ج.م)',
    'page.inventory.critical': 'حرج (أكثر من 180 يوم)',
    'page.inventory.warning': 'تحذير (أكثر من 90 يوم)',
    'page.inventory.warehouseSite': 'المخزن / الموقع',
    'page.inventory.itemType': 'نوع العنصر',
    'page.inventory.finishedGoodProduct': 'سلعة تامة / منتج',
    'page.inventory.rawMaterialIngredient': 'مادة خام / مكون',
    'page.inventory.snapshotDate': 'تاريخ اللقطة',
    'page.inventory.totalValuation': 'إجمالي التقييم (ج.م)',
    'page.inventory.record': 'تسجيل',
    'page.inventory.snapshotRecorded': 'تم تسجيل اللقطة بنجاح.',
    'page.inventory.snapshotFailed': 'فشل تسجيل اللقطة.',
    'page.inventory.365plusDays': 'أكثر من 365 يوم',
    'page.inventory.nDays': '{days} يوم',
    'page.inventory.nItems': '{count} عنصر',

    /* Promotions */
    'page.promotions.newPromotion': 'عرض ترويجي جديد',
    'page.promotions.search': 'بحث في العروض الترويجية…',
    'page.promotions.noPromotions': 'لا توجد عروض ترويجية بعد',
    'page.promotions.noPromotionsDesc': 'أنشئ أول عرض ترويجي لبدء تتبع الأثر على الإيرادات.',
    'page.promotions.name': 'الاسم',
    'page.promotions.discount': 'الخصم',
    'page.promotions.period': 'الفترة',
    'page.promotions.budget': 'الميزانية',
    'page.promotions.revenueImpact': 'الأثر على الإيرادات',
    'page.promotions.roi': 'العائد على الاستثمار',
    'page.promotions.description': 'خطط وتتبع وحلل العروض الترويجية.',
    'page.promotions.status': 'الحالة',
    'page.promotions.active': 'نشط',
    'page.promotions.inactive': 'غير نشط',
    'page.promotions.editPromotion': 'تعديل العرض الترويجي',
    'page.promotions.discountPct': 'نسبة الخصم',
    'page.promotions.discountAmount': 'قيمة الخصم (ج.م)',
    'page.promotions.startDate': 'تاريخ البداية',
    'page.promotions.endDate': 'تاريخ النهاية',
    'page.promotions.actualCost': 'التكلفة الفعلية',
    'page.promotions.incrementalRevenue': 'الإيرادات الإضافية',
    'page.promotions.product': 'المنتج',
    'page.promotions.allProducts': 'جميع المنتجات',
    'page.promotions.deleteConfirmMsg': 'هل أنت متأكد من حذف "{name}"؟',
    'page.promotions.promotionUpdated': 'تم تحديث العرض الترويجي بنجاح.',
    'page.promotions.promotionCreated': 'تم إنشاء العرض الترويجي بنجاح.',
    'page.promotions.promotionDeleted': 'تم حذف العرض الترويجي بنجاح.',
    'page.promotions.promotionDeleteFailed': 'فشل حذف العرض الترويجي.',

    /* BOM Recipes */
    'page.bomRecipes.description': 'إدارة قوائم مكونات المنتجات لوصفات التصنيع.',
    'page.bomRecipes.emptyDescription': 'أنشئ وصفات تصنيع لتحديد المواد والكميات المطلوبة للإنتاج.',
    'page.bomRecipes.emptyTitle': 'لا توجد وصفات تصنيع بعد',
    'page.bomRecipes.lockedDescription': 'إدارة وصفات التصنيع متاحة في باقات الأعمال والمؤسسات.',
    'page.bomRecipes.lockedTitle': 'وصفات التصنيع مقفولة',

    /* Customers */
    'page.customers.description': 'إدارة قائمة العملاء وملفاتهم.',
    'page.customers.emptyDescription': 'أضف أول عميل للبدء.',
    'page.customers.emptyTitle': 'لا يوجد عملاء بعد',

    /* Integrations */
    'page.integrations.title': 'التكاملات',
    'page.integrations.description': 'ربط الأنظمة الخارجية وإدارة تعيينات البيانات.',
    'page.integrations.connectionsHeader': 'الاتصالات',
    'page.integrations.mappingsHeader': 'التعيينات',
    'page.integrations.connectionsDescription': 'تكوين اتصالات بالأنظمة الخارجية لمزامنة البيانات.',
    'page.integrations.mappingsDescription': 'تحديد كيفية تعيين حقول البيانات بين الأنظمة الخارجية و idiibi FPA.',
    'page.integrations.addConnection': 'إضافة اتصال',
    'page.integrations.addMapping': 'إضافة تعيين',
    'page.integrations.selectConnection': 'اختر اتصالاً...',
    'page.integrations.selectMapping': 'اختر تعييناً...',
    'page.integrations.mappingName': 'اسم التعيين',
    'page.integrations.sourceSystem': 'النظام المصدر',
    'page.integrations.dataType': 'نوع البيانات',
    'page.integrations.isDefault': 'افتراضي',
    'page.integrations.status': 'الحالة',
    'page.integrations.connectionAdapter': 'موصل الاتصال',
    'page.integrations.testConnection': 'اختبار الاتصال',
    'page.integrations.connectionSuccessful': 'اختبار الاتصال ناجح.',
    'page.integrations.connectionFailed': 'فشل اختبار الاتصال.',
    'page.integrations.importMappingTemplate': 'استيراد قالب التعيين',
    'page.integrations.manualDataSync': 'مزامنة البيانات اليدوية',
    'page.integrations.triggerManualSync': 'تشغيل المزامنة اليدوية',
    'page.integrations.triggerSynchronization': 'تشغيل المزامنة',
    'page.integrations.syncDescription': 'مزامنة البيانات بين النظام الخارجي و idiibi FPA.',
    'page.integrations.syncPeriodFrom': 'من فترة المزامنة',
    'page.integrations.syncPeriodTo': 'إلى فترة المزامنة',
    'page.integrations.recordsSynced': 'السجلات المتزامنة',
    'page.integrations.syncCompleted': 'اكتملت المزامنة بنجاح.',
    'page.integrations.syncFailed': 'فشلت المزامنة.',
    'page.integrations.lockedTitle': 'التكاملات مقفولة',
    'page.integrations.lockedDescription': 'ميزات تكامل البيانات متاحة في باقات الأعمال والمؤسسات.',
    'page.integrations.noConnectionsTitle': 'لا توجد اتصالات بعد',
    'page.integrations.noConnectionsDescription': 'أضف اتصالاً بنظام خارجي لبدء مزامنة البيانات.',
    'page.integrations.noMappingsTitle': 'لا توجد تعيينات بعد',
    'page.integrations.noMappingsDescription': 'أضف تعييناً لتحديد كيفية ترجمة البيانات الخارجية إلى idiibi FPA.',
    'page.integrations.loadingConnections': 'جارٍ تحميل الاتصالات...',
    'page.integrations.loadingMappings': 'جارٍ تحميل التعيينات...',

    /* KPI Targets */
    'page.kpiTargets.description': 'تحديد وتتبع مستهدفات مؤشرات الأداء الرئيسية.',
    'page.kpiTargets.emptyDescription': 'أنشئ مستهدفات أداء لمراقبة أداء أعمالك.',
    'page.kpiTargets.emptyTitle': 'لا توجد مستهدفات أداء بعد',

    /* Materials */
    'page.materials.description': 'إدارة المواد الخام والمكونات المستخدمة في الإنتاج.',
    'page.materials.emptyDescription': 'أضف أول مادة للبدء.',
    'page.materials.emptyTitle': 'لا توجد مواد بعد',

    /* Notification Rules */
    'page.notificationRules.ruleName': 'اسم القاعدة',
    'page.notificationRules.triggerType': 'نوع المشغل',
    'page.notificationRules.threshold': 'الحد الأدنى',
    'page.notificationRules.targetAccount': 'الحساب المستهدف',
    'page.notificationRules.channel': 'القنوات',
    'page.notificationRules.site': 'الموقع',
    'page.notificationRules.status': 'الحالة',
    'page.notificationRules.triggerEvent': 'الحدث المشغل',
    'page.notificationRules.thresholdPct': 'نسبة الحد الأدنى (%)',
    'page.notificationRules.thresholdAmount': 'المبلغ الأدنى',
    'page.notificationRules.thresholdValue': 'قيمة الحد الأدنى',
    'page.notificationRules.accountScope': 'نطاق الحساب (اختياري)',
    'page.notificationRules.siteScope': 'نطاق الموقع (اختياري)',
    'page.notificationRules.targetGlAccount': 'حساب الدفتر العام المستهدف (اختياري)',
    'page.notificationRules.targetSite': 'الموقع المستهدف (اختياري)',
    'page.notificationRules.notifyRoles': 'الأدوار المُبلغ عنها (مفصولة بفاصلة)',
    'page.notificationRules.notificationChannels': 'قنوات الإشعارات',
    'page.notificationRules.ruleActive': 'القاعدة نشطة',
    'page.notificationRules.createRule': 'إنشاء قاعدة',
    'page.notificationRules.createTitle': 'إنشاء قاعدة تنبيه',
    'page.notificationRules.editTitle': 'تعديل قاعدة التنبيه',
    'page.notificationRules.ruleNamePlaceholder': 'مثال: تنبيه التباين > 10%',
    'page.notificationRules.thresholdPlaceholder': 'مثال: 10.0 لـ 10%',
    'page.notificationRules.notifyRolesPlaceholder': 'admin, finance',
    'page.notificationRules.channelsPlaceholder': 'system, email',
    'page.notificationRules.triggerVariancePct': 'حد التباين النسبي',
    'page.notificationRules.triggerVarianceAmount': 'حد التباين المطلق',
    'page.notificationRules.triggerKpiBreach': 'انتهاك مستهدف مؤشر الأداء',
    'page.notificationRules.triggerBudgetApproval': 'مطلوب موافقة الميزانية',
    'page.notificationRules.triggerForecastApproval': 'مطلوب موافقة التوقعات',
    'page.notificationRules.triggerImportFailed': 'فشل استيراد البيانات',
    'page.notificationRules.changeable': 'قابل للتغيير',
    'page.notificationRules.description': 'تكوين قواعد التنبيهات والإشعارات الآلية.',
    'page.notificationRules.emptyDescription': 'أنشئ قواعد إشعارات لتلقي تنبيهات حول الأحداث الرئيسية.',
    'page.notificationRules.emptyTitle': 'لا توجد قواعد إشعارات بعد',

    /* Product Categories */
    'page.productCategories.emptyDescription': 'أضف تصنيفات لتنظيم منتجاتك.',

    /* Products */
    'page.products.description': 'إدارة كتالوج المنتجات والتسعير.',
    'page.products.emptyDescription': 'أضف أول منتج للبدء.',
    'page.products.emptyTitle': 'لا توجد منتجات بعد',

    /* Suppliers */
    'page.suppliers.emptyDescription': 'أضف موردين لربطهم بالمواد وأوامر الشراء.',

    /* Users */
    'page.users.description': 'إدارة مستخدمي النظام وأدوارهم.',
    'page.users.emptyDescription': 'ادعُ أول مستخدم للتعاون.',
    'page.users.emptyTitle': 'لا يوجد مستخدمين بعد',

    /* Variance */
    'page.variance.description': 'تحليل الانحرافات بين الميزانية والتوقعات والفعليات.',
    'page.variance.budgetVsActual': 'الميزانية مقابل الفعلي',
    'page.variance.budgetVsForecast': 'الميزانية مقابل التوقعات',
    'page.variance.actualVsForecast': 'الفعلي مقابل التوقعات',
    'page.variance.threeWay': 'الانحراف الثلاثي',
    'page.variance.filterAnalysis': 'تصفية التحليل',
    'page.variance.fiscalYear': 'السنة المالية',
    'page.variance.periodMonth': 'الفترة / الشهر',
    'page.variance.account': 'الحساب',
    'page.variance.site': 'الموقع',
    'page.variance.product': 'المنتج',
    'page.variance.customer': 'العميل',
    'page.variance.allMonths': 'كل الأشهر',
    'page.variance.allAccounts': 'كل الحسابات',
    'page.variance.allSites': 'كل المواقع',
    'page.variance.allProducts': 'كل المنتجات',
    'page.variance.allCustomers': 'كل العملاء',
    'page.variance.search': 'بحث',
    'page.variance.refresh': 'تحديث',
    'page.variance.period': 'الفترة',
    'page.variance.productCustomer': 'المنتج / العميل',
    'page.variance.budget': 'الميزانية',
    'page.variance.actual': 'الفعلي',
    'page.variance.forecast': 'التوقعات',
    'page.variance.actVsBud': 'الفعلي مقابل الميزانية',
    'page.variance.forVsBud': 'التوقعات مقابل الميزانية',
    'page.variance.forVsAct': 'التوقعات مقابل الفعلي',
    'page.variance.noData': 'لا توجد بيانات متاحة',
    'page.variance.noDataDesc': 'اختر عوامل التصفية وقم بالتحديث لتحميل بيانات الانحراف.',
    'page.variance.varianceActBud': 'الانحراف (الفعلي مقابل الميزانية)',
    'page.variance.varianceForBud': 'الانحراف (التوقعات مقابل الميزانية)',
    'page.variance.varianceForAct': 'الانحراف (التوقعات مقابل الفعلي)',
    'common.role': 'الدور',
    'common.selectRole': 'اختر الدور...',
    'page.bomRecipes.addLine': 'إضافة بند',
    'page.bomRecipes.bomLinesSection': 'بنود قائمة المكونات',
    'page.bomRecipes.createRecipe': 'إنشاء وصفة',
    'page.bomRecipes.itemsUnit': 'عنصر',
    'page.bomRecipes.laborCost': 'تكلفة العمالة',
    'page.bomRecipes.linePrefix': 'بند قائمة المكونات',
    'page.bomRecipes.linesHeader': 'البنود',
    'page.bomRecipes.loadMetaError': 'فشل تحميل قوائم المنتجات والمواد.',
    'page.bomRecipes.material': 'المادة',
    'page.bomRecipes.noLinesError': 'قائمة المكونات تتطلب بند مادة واحد على الأقل.',
    'page.bomRecipes.noLinesText': 'لا توجد بنود بعد. انقر "إضافة بند" لإضافة المواد.',
    'page.bomRecipes.noMaterialError': 'اختيار المادة مفقود.',
    'page.bomRecipes.noProductError': 'الرجاء اختيار منتج مستهدف.',
    'page.bomRecipes.outputQty': 'كمية الإخراج',
    'page.bomRecipes.overheadCost': 'التكاليف العامة',
    'page.bomRecipes.product': 'المنتج',
    'page.bomRecipes.qtyError': 'يجب أن تكون الكمية أكبر من 0.',
    'page.bomRecipes.qtyPerOutput': 'الكمية لكل إخراج',
    'page.bomRecipes.removeLine': 'حذف البند',
    'page.bomRecipes.selectMaterial': 'اختر مادة...',
    'page.bomRecipes.selectProduct': 'اختر منتج...',
    'page.bomRecipes.unitCost': 'تكلفة الوحدة',
    'page.bomRecipes.version': 'الإصدار',
    'page.bomRecipes.wastagePct': 'نسبة الهدر %',
    'page.customers.contactEmail': 'البريد الإلكتروني للتواصل',
    'page.customers.contactPhone': 'هاتف التواصل',
    'page.customers.createCustomer': 'إنشاء عميل',
    'page.customers.customerCode': 'كود العميل',
    'page.customers.customerName': 'اسم العميل',
    'page.kpiTargets.kpiName': 'اسم مؤشر الأداء',
    'page.kpiTargets.annual': 'هدف سنوي إذا كان فارغاً',
    'page.kpiTargets.category': 'التصنيف',
    'page.kpiTargets.createTarget': 'إنشاء هدف',
    'page.kpiTargets.fiscalYear': 'السنة المالية',
    'page.kpiTargets.monthOptional': 'الشهر (1-12، اختياري)',
    'page.kpiTargets.siteScope': 'نطاق الموقع',
    'page.kpiTargets.targetValue': 'القيمة المستهدفة',
    'page.kpiTargets.unit': 'وحدة القياس',
    'kpiCategory.financial': 'مالي',
    'kpiCategory.hr': 'موارد بشرية',
    'kpiCategory.operational': 'تشغيلي',
    'kpiCategory.production': 'إنتاج',
    'kpiCategory.sales': 'مبيعات',
    'page.materials.createMaterial': 'إنشاء مادة',
    'page.materials.materialCode': 'كود المادة',
    'page.materials.materialName': 'اسم المادة',
    'page.materials.purchasePrice': 'سعر الشراء',
    'page.materials.safetyStock': 'المخزون الآمن',
    'page.materials.supplierId': 'معرف المورد',
    'page.materials.unitId': 'معرف الوحدة',
    'page.productCategories.createCategory': 'إنشاء تصنيف',
    'page.productCategories.parentIdOptional': 'معرف التصنيف الأب (اختياري)',
    'page.productCategories.parentIdPlaceholder': 'اتركه فارغاً للتصنيف الجذر',
    'page.products.categoryId': 'معرف التصنيف',
    'page.products.createProduct': 'إنشاء منتج',
    'page.products.productName': 'اسم المنتج',
    'page.products.salePrice': 'سعر البيع',
    'page.products.sku': 'كود المنتج',
    'page.products.standardCost': 'التكلفة المعيارية',
    'page.products.unitId': 'معرف الوحدة',
    'page.suppliers.createSupplier': 'إنشاء مورد',
    'page.users.createUser': 'إنشاء مستخدم',
    'page.users.lastLogin': 'آخر تسجيل دخول',
    'page.users.namePlaceholder': 'الاسم الكامل',
    'page.users.passwordPlaceholder': '8 أحرف كحد أدنى',

    /* ── Error messages ──────────────────────────────────────────────────── */
    'error.dashboardLoadFailed': 'فشل تحميل بيانات لوحة التحكم. يرجى المحاولة مرة أخرى.',
    'error.networkError': 'خطأ في الشبكة. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    'error.sessionExpired': 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    'error.requestFailed': 'فشل الطلب. يرجى مراجعة البيانات والمحاولة مرة أخرى.',
    'error.operationFailed': 'فشلت العملية.',
    'error.unexpectedError': 'حدث خطأ غير متوقع.',
    'error.loadFailed': 'فشل تحميل البيانات.',
    'error.saveFailed': 'فشل الحفظ.',
    'error.notFound': 'غير موجود.',
    'error.serverError': 'خطأ في الخادم. يرجى المحاولة لاحقاً.',
    'error.markReadFailed': 'فشل تعيين الإشعار كمقروء.',
    'error.deleteFailed': 'فشل الحذف.',
    'error.fetchFailed': 'فشل استرجاع البيانات.',
    'error.notificationsFetchFailed': 'فشل استرجاع الإشعارات.',
    'error.rulesFetchFailed': 'فشل استرجاع قواعد الإشعارات.',
    'error.ruleSaveFailed': 'فشل حفظ قاعدة التنبيه.',
    'error.ruleDeleteFailed': 'فشل حذف قاعدة الإشعار.',
    /* ── Notification translations ───────────────────────────────────────── */
    'notification.budgetThresholdExceeded': 'تجاوز حد الميزانية',
    'notification.spendingAlert': 'تنبيه الإنفاق',
    'notification.approvalRequired': 'الموافقة مطلوبة',
    'notification.newReportAvailable': 'تقرير جديد متاح',
    'notification.budgetThresholdBody': 'تم تجاوز حد الميزانية.',
    'notification.spendingBody': 'تم اكتشاف إنفاق غير عادي.',
    'notification.approvalBody': 'موافقتك مطلوبة.',
    'notification.newReportBody': 'تقرير جديد جاهز.',
    'notification.usdRateIncrease': 'تنبيه ارتفاع سعر الدولار',
    'notification.scenarioTriggered': 'تم إنشاء سيناريو',

    /* ── Auth keys ──────────────────────────────────────────────────────── */
    'auth.apiNotFound': 'واجهة البرمجة غير موجودة.',
    'auth.connectionFailed': 'فشل الاتصال.',
    'auth.protectedBy': 'محمي بالمصادقة.',

    /* ── Production Planning keys ───────────────────────────────────────── */
    'page.productionPlanning.savedSuccess': 'تم حفظ خطة الإنتاج بنجاح.',
    'page.productionPlanning.saveFailed': 'فشل حفظ خطة الإنتاج.',
    'page.productionPlanning.loadProductsFailed': 'فشل تحميل المنتجات.',
    'page.productionPlanning.quantityGreaterThanZero': 'يجب أن تكون الكمية أكبر من صفر.',
    'page.productionPlanning.bomExplosionComplete': 'تم تفكيك قائمة المكونات بنجاح.',
    'page.productionPlanning.bomExplosionFailed': 'فشل تفكيك قائمة المكونات.',

    /* ── Integrations keys ──────────────────────────────────────────────── */
    'page.integrations.fetchConnectionsFailed': 'فشل استرجاع الاتصالات.',
    'page.integrations.fetchMappingsFailed': 'فشل استرجاع تعيينات الاستيراد.',
    'page.integrations.oauthSuccess': 'تم الاتصال بنجاح عبر OAuth.',
    'page.integrations.testSucceeded': 'نجح اختبار الاتصال.',
    'page.integrations.testFailed': 'فشل اختبار الاتصال.',
    'page.integrations.testRequestFailed': 'فشل طلب الاختبار.',
    'page.integrations.connectionDeleted': 'تم حذف الاتصال بنجاح.',
    'page.integrations.deleteConnectionFailed': 'فشل حذف الاتصال.',
    'page.integrations.mappingDeleted': 'تم حذف التعيين بنجاح.',
    'page.integrations.deleteMappingFailed': 'فشل حذف التعيين.',
    'page.integrations.syncComplete': 'تمت المزامنة بنجاح.',
    'page.integrations.syncFailedManual': 'فشلت المزامنة. يرجى المحاولة يدوياً.',
    'page.integrations.mappingNotFound': 'التعيين غير موجود.',
    'page.integrations.previewSuccess': 'تم إنشاء المعاينة بنجاح.',
    'page.integrations.previewFailed': 'فشل إنشاء المعاينة.',
    'page.integrations.connectionUpdated': 'تم تحديث الاتصال بنجاح.',
    'page.integrations.connectionCreated': 'تم إنشاء الاتصال بنجاح.',
    'page.integrations.saveConnectionFailed': 'فشل حفظ الاتصال.',
    'page.integrations.mappingUpdated': 'تم تحديث التعيين بنجاح.',
    'page.integrations.mappingCreated': 'تم إنشاء التعيين بنجاح.',
    'page.integrations.saveMappingFailed': 'فشل حفظ التعيين.',
    'page.integrations.fieldRequired': 'هذا الحقل مطلوب.',

    /* ── Forecasts keys ─────────────────────────────────────────────────── */
    'page.forecasts.fetchFailed': 'فشل استرجاع التوقعات.',
    'page.forecasts.detailsFailed': 'فشل استرجاع تفاصيل التوقعات.',
    'page.forecasts.statusUpdateFailed': 'فشل تحديث حالة التوقعات.',
    'page.forecasts.generateLinesFailed': 'فشل إنشاء بنود التوقعات.',
    'page.forecasts.deleteFailed': 'فشل حذف التوقعات.',
    'page.forecasts.updatedSuccess': 'تم تحديث التوقعات بنجاح.',
    'page.forecasts.createdSuccess': 'تم إنشاء التوقعات بنجاح.',
    'page.forecasts.saveFailed': 'فشل حفظ التوقعات.',

    /* ── Budgets keys ───────────────────────────────────────────────────── */
    'page.budgets.fetchFailed': 'فشل استرجاع الميزانيات.',
    'page.budgets.detailsFailed': 'فشل استرجاع تفاصيل الميزانية.',
    'page.budgets.statusUpdateFailed': 'فشل تحديث حالة الميزانية.',
    'page.budgets.deleteFailed': 'فشل حذف الميزانية.',
    'page.budgets.saveFailed': 'فشل حفظ الميزانية.',

    /* ── Reports keys ───────────────────────────────────────────────────── */
    'page.reports.fetchFailed': 'فشل استرجاع التقارير.',
    'page.reports.exportFailed': 'فشل تصدير التقرير.',

    /* ── Settings keys ──────────────────────────────────────────────────── */
    'page.settings.loadCompanyFailed': 'فشل تحميل تفاصيل الشركة.',
    'page.settings.saveCompanyFailed': 'فشل حفظ ملف الشركة.',

    /* ── Variance keys ──────────────────────────────────────────────────── */
    'page.variance.fetchFailed': 'فشل استرجاع بيانات الانحراف.',

    /* ── Approvals keys ─────────────────────────────────────────────────── */
    'page.approvals.loadFailed': 'فشل تحميل الموافقات.',

    /* ── Promotions keys ────────────────────────────────────────────────── */
    'page.promotions.loadFailed': 'فشل تحميل العروض الترويجية.',

    /* ── Scenarios keys ─────────────────────────────────────────────────── */
    'page.scenarios.fetchFailed': 'فشل استرجاع السيناريوهات.',

    /* ── Headcount Plans keys ───────────────────────────────────────────── */
    'page.headcountPlans.fetchFailed': 'فشل استرجاع خطط التوظيف.',

    /* ── Inventory keys ─────────────────────────────────────────────────── */
    'page.inventory.fetchFailed': 'فشل استرجاع بيانات المخزون.',

    /* ── Backend error code translations ─────────────────────────────────── */
    'backend.ORACLE_TABLE_NOT_FOUND': 'الجدول أو العرض غير موجود في Oracle. يرجى التحقق من تعيين الاستيراد.',
    'backend.ORACLE_INVALID_COLUMN': 'اسم عمود Oracle غير صالح.',
    'backend.ORACLE_INVALID_CREDENTIALS': 'اسم مستخدم أو كلمة مرور Oracle غير صالحة.',
    'backend.ORACLE_CONNECTION_FAILED': 'تعذر الاتصال بمضمن/منفذ/خدمة Oracle.',
    'backend.ORACLE_CLIENT_NOT_CONFIGURED': 'عميل Oracle غير مُعد على هذا الخادم.',
    'backend.ORACLE_UNKNOWN': 'حدث خطأ في Oracle.',
    'backend.MAPPING_VALIDATION_FAILED': 'فشل التحقق من التعيين.',
    'backend.MAPPING_NOT_FOUND': 'قالب التعيين غير موجود.',
    'backend.SYNC_FAILED': 'فشلت مزامنة البيانات.',
    'backend.SYNC_NO_ROWS': 'لم يتم استرجاع صفوف لتنفيذ المزامنة.',
    'backend.PREVIEW_FAILED': 'فشل إنشاء المعاينة.',
    'backend.PREVIEW_INVALID_TABLE': 'تنسيق اسم الجدول غير صالح.',
    'backend.PREVIEW_INVALID_COLUMN': 'اسم العمود غير صالح.',
    'backend.CONNECTION_NOT_FOUND': 'الاتصال غير موجود.',
    'backend.CONNECTION_TEST_FAILED': 'فشل اختبار الاتصال.',
    'backend.AI_UNAVAILABLE': 'اقتراحات الذكاء الاصطناعي غير متاحة. يرجى إعداد مفتاح GEMINI_API_KEY.',
    'backend.AI_INVALID_RESPONSE': 'استجابة الذكاء الاصطناعي غير صالحة. يرجى المحاولة مرة أخرى.',
    'backend.AI_GENERATION_FAILED': 'فشل إنشاء اقتراحات الذكاء الاصطناعي. يرجى المحاولة لاحقاً.',
    'backend.AI_PROVIDER_OVERLOADED': 'خدمة الذكاء الاصطناعي مشغولة حالياً. يرجى المحاولة بعد بضع دقائق.',
    'backend.AUTH_INVALID_CREDENTIALS': 'بيانات الاعتماد غير صالحة. يرجى المحاولة مرة أخرى.',
    'backend.AUTH_USER_INACTIVE': 'حساب المستخدم غير نشط.',
    'backend.AUTH_TOKEN_EXPIRED': 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    'backend.AUTH_TENANT_REQUIRED': 'معرف المؤسسة مطلوب.',
    'backend.AUTH_TENANT_INVALID': 'معرف المؤسسة غير صالح.',
    'backend.NOT_FOUND': 'المورد غير موجود.',
    'backend.VALIDATION_FAILED': 'فشل التحقق.',
    'backend.COMPANY_NOT_FOUND': 'الشركة غير موجودة.',
    'backend.CONCURRENCY_CONFLICT': 'تم تعديل هذا السجل بواسطة مستخدم آخر. يرجى التحديث والمحاولة مرة أخرى.',
    'backend.DEFAULT': 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    /* Enterprise Import */
    'import.enterprise.title': 'استيراد البيانات',
    'import.enterprise.subtitle': 'ارفع ملف CSV أو Excel لاستيراد البيانات إلى النظام',
    'import.enterprise.selectModule': 'اختر الوحدة',
    'import.enterprise.chooseFile': 'اختر الملف',
    'import.enterprise.dragDrop': 'اسحب وأفلت الملف هنا',
    'import.enterprise.orClick': 'أو انقر للتصفح',
    'import.enterprise.supportedFormats': 'الصيغ المدعومة: CSV، XLSX، XLS',
    'import.enterprise.maxSize': 'الحد الأقصى لحجم الملف: 10 ميجابايت',
    'import.enterprise.uploadAndValidate': 'رفع وتحقق',
    'import.enterprise.cancel': 'إلغاء',
    'import.enterprise.validating': 'جاري التحقق...',
    'import.enterprise.preview': 'معاينة',
    'import.enterprise.validRows': 'الصفوف الصحيحة',
    'import.enterprise.errorRows': 'الصفوف الخاطئة',
    'import.enterprise.commit': 'تنفيذ الاستيراد',
    'import.enterprise.committing': 'جاري التنفيذ...',
    'import.enterprise.done': 'اكتمل الاستيراد',
    'import.enterprise.history': 'سجل الاستيراد',
    'import.enterprise.noHistory': 'لا يوجد سجل استيراد بعد',
    'import.enterprise.status': 'الحالة',
    'import.enterprise.rowsInserted': 'صفوف مضافة',
    'import.enterprise.rowsUpdated': 'صفوف محدثة',
    'import.enterprise.rowsFailed': 'صفوف فاشلة',
    'import.enterprise.timestamp': 'الوقت',
    'import.enterprise.module': 'الوحدة',
    'import.enterprise.fileName': 'اسم الملف',
    'import.enterprise.close': 'إغلاق',

    /* Support Center */
    'nav.supportCenter': 'مركز الدعم',
    'nav.helpAndSupport': 'المساعدة والدعم',
    'nav.contactUs': 'اتصل بنا',
    'nav.releases': 'الإصدارات والتغييرات',
    'nav.documentation': 'التوثيق',
    'common.openSidebar': 'فتح القائمة الجانبية',
    'common.reloadLatestData': 'تحميل أحدث البيانات',
    'page.contactUs.title': 'اتصل بنا',
    'page.contactUs.description': 'نحن هنا لمساعدتك. تواصل مع فريقنا للدعم أو استفسارات المبيعات أو الأسئلة العامة.',
    'page.contactUs.supportInfo': 'معلومات الدعم',
    'page.contactUs.businessHours': 'ساعات العمل',
    'page.contactUs.businessHoursWeekdays': 'الأحد - الخميس: 9:00 صباحاً - 6:00 مساءً',
    'page.contactUs.businessHoursWeekend': 'الجمعة - السبت: مغلق',
    'page.contactUs.faq': 'الأسئلة الشائعة',
    'page.contactUs.faqQuestion1': 'كيف أستورد بيانات Excel؟',
    'page.contactUs.faqAnswer1': 'انتقل إلى تكامل Excel، حمّل النموذج، أدخل بياناتك، ثم ارفعه. سيقوم النظام بالتحقق والاستيراد تلقائياً.',
    'page.contactUs.faqQuestion2': 'هل يمكنني تخصيص لوحة التحكم؟',
    'page.contactUs.faqAnswer2': 'نعم! يمكنك التصفية حسب السنة المالية والفترة واستخدام الرسوم البيانية المختلفة لعرض البيانات التي تهمك.',
    'page.contactUs.faqQuestion3': 'كيف أضيف مستخدمين جدد؟',
    'page.contactUs.faqAnswer3': 'انتقل إلى التحكم في النظام > المستخدمون واضغط على زر إضافة. يمكنك تعيين الأدوار والصلاحيات للمستخدمين الجدد.',
    'page.contactUs.faqQuestion4': 'هل بياناتي آمنة؟',
    'page.contactUs.faqAnswer4': 'نعم. جميع البيانات مشفرة أثناء النقل وفي وضع الراحة. نستخدم أمان على مستوى المؤسسات مع التحكم في الوصول القائم على الأدوار.',
    'page.contactUs.faqQuestion5': 'كيف أنشئ موازنة؟',
    'page.contactUs.faqAnswer5': 'انتقل إلى الموازنة، أنشئ دورة موازنة جديدة، ثم استورد أسطر الموازنة عبر Excel أو أدخلها يدوياً.',
    'page.contactUs.faqQuestion6': 'كيف أنشئ تقارير؟',
    'page.contactUs.faqAnswer6': 'انتقل إلى التقارير، حدد نوع التقرير (قائمة الدخل، الميزانية العمومية، التدفقات النقدية، إلخ)، حدد السنة المالية والفلاتر، ثمصدر.',
    'page.contactUs.faqQuestion7': 'هل بياناتي آمنة؟',
    'page.contactUs.faqAnswer7': 'نعم. جميع البيانات مخزنة محلياً على تثبيت سطح المكتب الخاص بك. لا يتم إرسال أي بيانات إلى خوادم خارجية ما لم تقم بتكوين اقتراحات الذكاء الاصطناعي.',
    'page.contactUs.responseTime': 'نرد عادةً خلال 24 ساعة عمل',
    'page.contactUs.localDesktopNotice': 'هذا تثبيت سطح مكتب محلي. للمساعدة الفورية، تواصل معنا عبر واتساب أو البريد الإلكتروني.',
    'page.contactUs.technicalSupport': 'الدعم الفني',
    'page.contactUs.salesInquiry': 'استفسار المبيعات',
    'page.contactUs.generalInquiry': 'استفسار عام',
    'page.contactUs.contactInformation': 'معلومات الاتصال',
    'page.contactUs.website': 'الموقع الإلكتروني',
    'page.contactUs.email': 'البريد الإلكتروني',
    'page.contactUs.whatsapp': 'واتساب',
    'page.contactUs.visitWebsite': 'زيارة الموقع',
    'page.contactUs.sendEmail': 'إرسال بريد إلكتروني',
    'page.contactUs.chatOnWhatsApp': 'محادثة عبر واتساب',
    'page.contactUs.copyToClipboard': 'نسخ',
    'page.contactUs.copied': 'تم النسخ!',
    'page.contactUs.openINGmail': 'فتح في Gmail',
    'page.contactUs.contactForm': 'نموذج الاتصال',
    'page.contactUs.fullName': 'الاسم الكامل',
    'page.contactUs.fullNamePlaceholder': 'أدخل اسمك الكامل',
    'page.contactUs.emailAddress': 'البريد الإلكتروني',
    'page.contactUs.emailPlaceholder': 'أدخل بريدك الإلكتروني',
    'page.contactUs.subject': 'الموضوع',
    'page.contactUs.subjectPlaceholder': 'كيف يمكننا مساعدتك؟',
    'page.contactUs.message': 'الرسالة',
    'page.contactUs.messagePlaceholder': 'أخبرنا المزيد عن استفسارك...',
    'page.contactUs.sendMessage': 'إرسال الرسالة',
    'page.contactUs.sending': 'جاري الإرسال...',
    'page.contactUs.messageSent': 'تم إرسال رسالتك بنجاح!',
    'page.contactUs.inquiryType': 'نوع الاستفسار',
    'page.contactUs.priority': 'الأولوية',
    'page.contactUs.messageFailed': 'فشل إرسال الرسالة. يرجى المحاولة مرة أخرى.',
    'page.contactUs.inquiryExcelUpload': 'مشكلة في رفع ملف Excel',
    'page.contactUs.inquiryTemplateDownload': 'مشكلة في تحميل نموذج Excel',
    'page.contactUs.inquiryDashboardIncorrect': 'أرقام لوحة التحكم غير صحيحة',
    'page.contactUs.inquiryDarkMode': 'مشكلة في الألوان أو العرض',
    'page.contactUs.inquiryLogin': 'مشكلة في تسجيل الدخول',
    'page.contactUs.inquiryImportOrder': 'مشكلة في ترتيب استيراد البيانات',
    'page.contactUs.inquiryMissingMaster': 'حسابات أو منتجات أو فروع غير موجودة',
    'page.contactUs.inquiryScenario': 'مشكلة في السيناريو أو التوقعات',
    'page.contactUs.inquiryExchangeRate': 'مشكلة في سعر الصرف',
    'page.contactUs.inquiryGeneral': 'سؤال عام',
    'page.contactUs.priorityLow': 'منخفض',
    'page.contactUs.priorityNormal': 'عادي',
    'page.contactUs.priorityHigh': 'مرتفع',
    'page.contactUs.priorityUrgent': 'عاجل',

    /* AI Settings */
    'page.aiSettings.title': 'تكامل الذكاء الاصطناعي',
    'page.aiSettings.description': 'تكوين اقتراحات السيناريو بالذكاء الاصطناعي',
    'page.aiSettings.provider': 'مزود الذكاء الاصطناعي',
    'page.aiSettings.apiKey': 'مفتاح API',
    'page.aiSettings.apiKeyPlaceholder': 'أدخل مفتاح Gemini API',
    'page.aiSettings.model': 'النموذج',
    'page.aiSettings.testConnection': 'اختبار الاتصال',
    'page.aiSettings.save': 'حفظ الإعدادات',
    'page.aiSettings.enabled': 'الذكاء الاصطناعي مفعل',
    'page.aiSettings.disabled': 'الذكاء الاصطناعي معطل',
    'page.aiSettings.noKeyConfigured': 'أضف مفتاح Gemini API في الإعدادات ← تكامل الذكاء الاصطناعي لتفعيل اقتراحات السيناريو.',
    'page.aiSettings.saveSuccess': 'تم حفظ إعدادات الذكاء الاصطناعي بنجاح',
    'page.aiSettings.saveFailed': 'فشل في حفظ إعدادات الذكاء الاصطناعي',

    /* Import Error Response */
    'import.error.title': 'لا يمكن استيراد {module}',
    'import.error.missingData': 'بعض البيانات الأساسية غير موجودة. قم باستيراد البيانات المطلوبة أولاً ثم ارفع الملف مرة أخرى.',
    'import.error.requiredSteps': 'الخطوات المطلوبة:',
    'import.error.actions.downloadTemplate': 'تنزيل القالب',
    'import.error.actions.downloadMasterData': 'تنزيل قالب البيانات الأساسية',
    'import.error.actions.viewImportOrder': 'عرض ترتيب الاستيراد',
    'import.error.actions.clearReUpload': 'مسح وإعادة الرفع',
    'import.error.steps.importAccounts': 'استيراد الحسابات',
    'import.error.steps.importSites': 'استيراد الفروع',
    'import.error.steps.importCostCenters': 'استيراد مراكز التكلفة',
    'import.error.steps.importUnits': 'استيراد الوحدات',
    'import.error.steps.importSuppliers': 'استيراد الموردين',
    'import.error.steps.importCustomers': 'استيراد العملاء',
    'import.error.steps.importMaterials': 'استيراد المواد',
    'import.error.steps.importProducts': 'استيراد المنتجات',
    'import.error.steps.uploadAgain': 'رفع {module} مرة أخرى',
    'import.error.missingAccount': 'الحساب "{value}" غير موجود (صف {row}, عمود: {column})',
    'import.error.missingSite': 'الفرع "{value}" غير موجود (صف {row}, عمود: {column})',
    'import.error.missingCostCenter': 'مركز التكلفة "{value}" غير موجود (صف {row}, عمود: {column})',
    'import.error.missingProduct': 'المنتج "{value}" غير موجود (صف {row}, عمود: {column})',
    'import.error.missingMaterial': 'المادة "{value}" غير موجودة (صف {row}, عمود: {column})',
    'import.error.missingCustomer': 'العميل "{value}" غير موجود (صف {row}, عمود: {column})',
    'import.error.fixAccount': 'أضف هذا الحساب في الحسابات، أو اختر حساباً موجوداً من ورقة المرجع.',
    'import.error.fixSite': 'أضف هذا الفرع في الفروع، أو اختر فرعاً موجوداً من ورقة المرجع.',
    'import.error.fixCostCenter': 'أضف مركز التكلفة هذا في مراكز التكلفة، أو اختر مركزاً موجوداً من ورقة المرجع.',
    'import.error.fixProduct': 'أضف هذا المنتج في المنتجات، أو اختر منتجاً موجوداً من ورقة المرجع.',
    'import.error.fixMaterial': 'أضف هذه المادة في المواد، أو اختر مادة موجودة من ورقة المرجع.',
    'import.error.fixCustomer': 'أضف هذا العميل في العملاء، أو اختر عميلاً موجوداً من ورقة المرجع.',
    'import.error.ambiguousMatch': 'القيمة "{value}" تطابق عدة سجلات: {matches}. يرجى استخدام الكود بالضبط.',
    'import.error.rowDetails': 'تفاصيل الصف',
    'import.error.noErrors': 'لا توجد أخطاء',
    'import.error.invalidRows': '{n} صفوف تحتوي على أخطاء',
    'import.error.validRows': '{n} صفوف صالحة',
    'import.error.howToFix': 'كيفية الإصلاح',
    'import.error.requiredImportOrder': 'ترتيب الاستيراد المطلوب',
    'import.error.downloadEmptyTemplate': 'تنزيل قالب الميزانية الفارغ',
    'import.error.downloadMasterData': 'تنزيل قوالب البيانات الأساسية',
    'import.error.goToExcelIntegration': 'الانتقال إلى تكامل Excel',
    'import.error.importBudgetLines': 'ترتيب الاستيراد المطلوب لبنود الميزانية:',
    'import.error.fileTooLarge': 'الملف المرفوع يتجاوز الحجم المسموح به (50 ميجا).',
    'import.error.unsupportedFileType': 'نوع الملف غير مدعوم. يرجى رفع ملف CSV (.csv) أو Excel (.xlsx, .xls).',
    'import.error.numbersNotSupported': 'ملفات Apple Numbers (.numbers) غير مدعومة. يرجى تصدير جدول البيانات كـ CSV أو Excel (.xlsx) قبل الرفع.',
    'import.error.emptyFile': 'الملف المرفوع فارغ. يرجى إضافة بيانات قبل الاستيراد.',
    'import.error.emptyTemplate': 'هذا القالب لا يحتوي على أي بيانات. يرجى تعبئته قبل الاستيراد.',
    'import.error.summary': 'ملخص الاستيراد',
  },
};
