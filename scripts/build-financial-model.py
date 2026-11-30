"""Build the pitch workbook; all HIPANAW inputs are illustrative assumptions."""
from pathlib import Path
from math import ceil
from decimal import Decimal
import csv
import zipfile
import xml.etree.ElementTree as ET

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.workbook.properties import CalcProperties

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs'
BOOK = OUT / 'hipanaw-financial-model.xlsx'
wb = Workbook()
inputs = wb.active
inputs.title = 'Assumptions'
scenarios = wb.create_sheet('Monthly scenarios')
notes = wb.create_sheet('Read me')
wb.calculation = CalcProperties(calcId=191029, fullCalcOnLoad=True, calcMode='auto')
cache = {1: {}, 2: {}}

def formula(sheet, cell, expression, value):
    sheet[cell] = expression
    cache[wb.index(sheet) + 1][cell] = value

inputs.append(['HIPANAW | Partner Plus financial model'])
inputs.append(['Illustrative assumptions, 8 October 2026. Edit blue cells; amounts are PHP.'])
inputs.append(['Subscriptions only. Surplus is before income tax, startup costs and growth acquisition.'])
inputs.append(['Assumption', 'Value', 'Meaning'])
assumptions = [
    ('Monthly subscription price', 799, 'Net revenue before any applicable output tax; proposed price, not validated.'),
    ('Paid share of active businesses', .25, '25% means three active free accounts per payer; not measured conversion.'),
    ('Collection percentage', .035, 'Rounded planning allowance; confirm actual provider terms.'),
    ('Collection fee per monthly payment', 15, 'One collection per payer per month.'),
    ('Refund / credit allowance', .02, 'Planning reserve against gross subscription revenue.'),
    ('Incremental servicing per paid account', 100, 'Additional support and usage beyond the core operating team.'),
    ('Servicing per active free account', 10, 'Assumes self-service; personal onboarding costs require validation.'),
    ('Monthly payer churn', .05, 'Replacement demand only, not net growth.'),
    ('Cost to acquire a replacement payer', 1000, 'Acquisition expense, separate from ongoing servicing.'),
    ('Founder / product maintenance', 40000, 'Monthly planning allocation, not a quoted salary.'),
    ('Core partner operations', 20000, 'General operations; incremental account cost modeled separately.'),
    ('Hosting, tools, backups and email', 5000, 'Monthly planning allocation.'),
    ('Accounting, administration, contingency', 5000, 'Monthly planning allocation.'),
    ('General content and local coordination', 5000, 'Does not include payer acquisition spending.'),
]
for row in assumptions:
    inputs.append(row)
inputs['A19'] = 'Total fixed monthly costs'
formula(inputs, 'B19', '=SUM(B14:B18)', 75000)
inputs['C19'] = 'Sum of the five budget allocations above.'
inputs['A20'], inputs['B20'], inputs['C20'] = 'Target paying accounts', 150, 'Change this to explore the target and stress scenarios.'

money_format = '#,##0.00;[Red](#,##0.00);0.00'
for row in range(5, 21):
    inputs[f'B{row}'].number_format = '0.0%' if row in (6, 7, 9, 12) else money_format
    if row != 19:
        inputs[f'B{row}'].fill = PatternFill('solid', fgColor='EAF3FF')
        inputs[f'B{row}'].font = Font(color='174D9C')
inputs['B20'].number_format = '0'
nonnegative = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1=0)
fraction = DataValidation(type='decimal', operator='between', formula1=0, formula2=1)
positive_fraction = DataValidation(type='decimal', operator='between', formula1=.0001, formula2=1)
integer = DataValidation(type='whole', operator='between', formula1=0, formula2=1000000)
for rule in (nonnegative, fraction, positive_fraction, integer):
    rule.errorTitle, rule.error = 'Check this assumption', 'Enter a valid nonnegative value within the allowed range.'
    rule.showErrorMessage = True
    rule.errorStyle = 'stop'
    inputs.add_data_validation(rule)
for row in (5, 8, 10, 11, 13, 14, 15, 16, 17, 18):
    nonnegative.add(f'B{row}')
for row in (7, 9, 12):
    fraction.add(f'B{row}')
positive_fraction.add('B6')
integer.add('B20')

scenarios.append(['HIPANAW | Monthly subscription scenarios'])
scenarios.append(['Edit blue cells on Assumptions. These are steady-state scenarios, not a forecast.'])
scenarios.append(['Negative values are operating losses. No service-fee or advertising revenue included.'])
scenarios.append(['PHP unless otherwise stated', '50 payers', '100 payers', 'Target', '10% paid share stress', 'Higher fixed costs stress'])
labels = {
    5: 'Paying business accounts', 6: 'Paid share of active businesses',
    7: 'Active free accounts (expected)', 8: 'Monthly price per payer',
    9: 'Gross subscription revenue', 10: 'Collection fee allowance',
    11: 'Refund / credit allowance', 12: 'Incremental paid-account servicing',
    13: 'Free-account servicing', 14: 'Replacement acquisition',
    15: 'Fixed operating budget', 16: 'Total modeled monthly costs',
    17: 'Operating surplus / (loss)', 18: 'Contribution per payer',
    19: 'Break-even paying accounts', 20: 'Active accounts needed at break-even',
    21: 'Initial payer acquisition alone (not monthly)',
}
for row, label in labels.items():
    scenarios.cell(row, 1, label)

def calculate(n, share, fixed):
    # Decimal arithmetic supplies independently checkable default snapshot values.
    p, s, f = Decimal(799), Decimal(str(share)), Decimal(fixed)
    n = Decimal(n)
    free = n * (1-s) / s
    revenue = n*p
    fees = n*(p*Decimal('.035')+15)
    refunds = revenue*Decimal('.02')
    support, free_cost, replacement = n*100, free*10, n*Decimal('.05')*1000
    contribution = p*(1-Decimal('.035')-Decimal('.02'))-15-100-10*(1-s)/s-50
    costs = fees+refunds+support+free_cost+replacement+f
    breakeven = ceil(f/contribution)
    return {5: n, 6: s, 7: free, 8: p, 9: revenue, 10: fees, 11: refunds,
            12: support, 13: free_cost, 14: replacement, 15: f, 16: costs,
            17: revenue-costs, 18: contribution, 19: breakeven,
            20: ceil(Decimal(breakeven)/s), 21: n*1000}

snapshots = []
for col, n, share, fixed in [('B', 50, .25, 75000), ('C', 100, .25, 75000),
                            ('D', 150, .25, 75000), ('E', 150, .1, 75000),
                            ('F', 150, .25, 110000)]:
    values = calculate(n, share, fixed)
    a = 'Assumptions!$B$'
    expressions = {
        5: f'={n}' if col in ('B', 'C') else f'={a}20',
        6: '=.1' if col == 'E' else f'={a}6',
        7: f'={col}5*(1-{col}6)/{col}6', 8: f'={a}5',
        9: f'={col}5*{col}8', 10: f'={col}5*({col}8*{a}7+{a}8)',
        11: f'={col}9*{a}9', 12: f'={col}5*{a}10',
        13: f'={col}7*{a}11', 14: f'={col}5*{a}12*{a}13',
        15: '=110000' if col == 'F' else f'={a}19',
        16: f'=SUM({col}10:{col}15)', 17: f'={col}9-{col}16',
        18: f'={col}8*(1-{a}7-{a}9)-{a}8-{a}10-{a}11*(1-{col}6)/{col}6-{a}12*{a}13',
        19: f'=IF({col}18>0,ROUNDUP({col}15/{col}18,0),"No break-even")',
        20: f'=IF(ISNUMBER({col}19),ROUNDUP({col}19/{col}6,0),"No break-even")',
        21: f'={col}5*{a}13',
    }
    for row, expression in expressions.items():
        formula(scenarios, f'{col}{row}', expression, float(values[row]))
        scenarios[f'{col}{row}'].number_format = '0.0%' if row == 6 else ('0' if row in (5, 19, 20) else money_format)
    snapshots.append(values)
scenarios['A23'] = 'Startup development, growth acquisition, income tax, financing and booking operations are excluded.'
scenarios['A24'] = 'Model output is conditional on the assumptions. The reachable business population has not been validated.'
scenarios['A25'] = 'Net subscription revenue is before any applicable output tax; final advertised tax-inclusive pricing is unresolved.'
scenarios.conditional_formatting.add('B17:F17', CellIsRule(operator='lessThan', formula=['0'], fill=PatternFill('solid', fgColor='FCE9E6')))

readme = [
    ('HIPANAW | How to use this model', ''),
    ('Status', 'Proposed Partner Plus at PHP 799/month. No validated paying customers or guaranteed profit.'),
    ('Use', 'Open in Excel or import into Google Sheets. Change blue cells on Assumptions; scenario formulas recalculate.'),
    ('Read the proposal', 'See docs/hipanaw-business-model.md for plan inclusions, owner benefits, pitch copy and validation gates.'),
    ('Default outcome', '150 payers: PHP 119,850 revenue; PHP 9,008.25 modeled operating surplus. Base break-even: 134 payers.'),
    ('Demand is unverified', '134 payers at 25% paid share requires 536 active businesses. No research has established this addressable base.'),
    ('Retention', 'At 5% monthly churn, 150 payers need an expected 7.5 replacement payers each month to remain flat.'),
    ('Cost interpretation', 'Fixed core staffing and additional per-account servicing are separate budget allowances. Validate capacity and quotes.'),
    ('Scope', 'Subscriptions only. No booking GMV, traveler service fees, sponsorship, or setup revenue is included.'),
    ('Excluded', 'Income tax, financing, initial development, growth acquisition, booking processing/settlements/disputes and booking-specific operations.'),
    ('Initial funding', 'Initial acquisition alone is modeled at PHP 1,000 per payer. Product costs and cumulative operating losses require additional funding.'),
    ('Validation', 'Interview 20 owners; pilot with 10; test actual payment at PHP 799; measure renewal and support costs over 90 days.'),
    ('Sirvoy benchmark', 'https://sirvoy.com/pricing/'),
    ('RUSH benchmark', 'https://www.rush.ph/pricing/estore'),
    ('Payment fee benchmark', 'https://www.paymongo.com/en/pricing'),
    ('Source caveats', 'Checked 8 October 2026. RUSH has a PHP 10,000 monthly minimum. Provider rates do not validate demand or equal our cost estimates.'),
    ('Current prototype', 'Browser-local demo. Proposed subscription benefits require production implementation before charging owners.'),
]
for row in readme:
    notes.append(row)
for row in (13, 14, 15):
    notes[f'B{row}'].hyperlink = notes[f'B{row}'].value
    notes[f'B{row}'].style = 'Hyperlink'

for sheet in wb:
    sheet.sheet_view.showGridLines = False
    sheet.freeze_panes = 'B5' if sheet != notes else 'B2'
    sheet.column_dimensions['A'].width = 48
    for row in sheet:
        for cell in row:
            cell.alignment = Alignment(vertical='top', wrap_text=True)
    sheet.row_dimensions[1].height = 30
    sheet['A1'].font = Font(size=18, bold=True, color='0D3D2B')
    if sheet != notes:
        for cell in sheet[4]:
            cell.fill = PatternFill('solid', fgColor='0D3D2B')
            cell.font = Font(color='FFFFFF', bold=True)
        sheet.row_dimensions[4].height = 36
    sheet.sheet_properties.pageSetUpPr.fitToPage = True
    sheet.page_setup.orientation = 'landscape'
    sheet.page_setup.paperSize = sheet.PAPERSIZE_A4
    sheet.page_setup.fitToWidth, sheet.page_setup.fitToHeight = 1, 1
inputs.column_dimensions['B'].width = 20
inputs.column_dimensions['C'].width = 85
for row in range(5, 21):
    inputs.row_dimensions[row].height = 32
for col in 'BCDEF':
    scenarios.column_dimensions[col].width = 23
for row in (9, 17, 19):
    for cell in scenarios[row]:
        cell.font = Font(bold=True, color='0D3D2B')
        cell.fill = PatternFill('solid', fgColor='E8F2EB')
for row in (2, 3, 23, 24, 25):
    scenarios.merge_cells(start_row=row, start_column=1, end_row=row, end_column=6)
    scenarios.row_dimensions[row].height = 30
inputs.merge_cells('A2:C2')
inputs.merge_cells('A3:C3')
inputs.row_dimensions[3].height = 32
notes.column_dimensions['B'].width = 115
for row in range(2, len(readme)+1):
    notes.row_dimensions[row].height = 44
wb.active = 1
wb.save(BOOK)

# Supply cached default formula results for previewers; Excel recalculates on edit.
ns = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(BOOK) as archive:
    files = {name: archive.read(name) for name in archive.namelist()}
for index, cells in cache.items():
    filename = f'xl/worksheets/sheet{index}.xml'
    tree = ET.fromstring(files[filename])
    for cell in tree.findall('.//s:c', ns):
        if cell.attrib.get('r') in cells:
            value = cell.find('s:v', ns)
            if value is None:
                value = ET.SubElement(cell, f'{{{ns["s"]}}}v')
            value.text = str(cells[cell.attrib['r']])
    files[filename] = ET.tostring(tree, encoding='utf-8', xml_declaration=True)
with zipfile.ZipFile(BOOK, 'w', zipfile.ZIP_DEFLATED) as archive:
    for name, data in files.items():
        archive.writestr(name, data)

with (OUT / 'hipanaw-financial-scenarios.csv').open('w', encoding='utf-8-sig', newline='') as handle:
    writer = csv.writer(handle)
    writer.writerow(['Monthly PHP; illustrative assumptions', '50 payers', '100 payers', '150 payers', '150 payers;10% paid share', '150 payers;110000 fixed cost'])
    for row, label in labels.items():
        writer.writerow([label] + [str(values[row]) for values in snapshots])

# Verify numeric identities, the break-even boundary, and formula/cache retention.
assert snapshots[2][17] == Decimal('9008.250')
assert snapshots[3][17] == Decimal('8.250')
assert snapshots[0][19] == 134 and snapshots[4][19] == 197
assert calculate(133, .25, 75000)[17] < 0 <= calculate(134, .25, 75000)[17]
for values in snapshots:
    assert values[9] - sum(values[row] for row in range(10, 16)) == values[17]
numeric = load_workbook(BOOK, data_only=True)
formulas = load_workbook(BOOK, data_only=False)
for index, cells in cache.items():
    for cell, expected in cells.items():
        assert abs(float(numeric.worksheets[index-1][cell].value) - float(expected)) < .000001
        assert formulas.worksheets[index-1][cell].data_type == 'f'
print(f'Created {BOOK}')
print(f'Verified {sum(len(cells) for cells in cache.values())} cached formulas, five scenario cost reconciliations, and break-even at 134 payers.')
