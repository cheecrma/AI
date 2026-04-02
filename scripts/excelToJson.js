/**
 * Excel/CSV to JSON Converter for Aether-Node
 *
 * This script converts Excel or CSV files into the glossary.json format
 * used by the 3D visualization.
 *
 * Usage: npm run convert -- input.xlsx output.json
 * Or:    node scripts/excelToJson.js input.xlsx output.json
 *
 * Expected Excel/CSV columns:
 * - id: Unique identifier (lowercase, no spaces)
 * - term: Short display name (e.g., "LLM")
 * - fullName: Full name (e.g., "Large Language Model")
 * - category: Category name (e.g., "Model", "Infrastructure")
 * - description: Description text
 * - connections: Comma-separated list of related term IDs
 * - color: (Optional) Hex color code
 */

import * as XLSX from 'xlsx'
import { parse } from 'csv-parse/sync'
import * as fs from 'fs'
import * as path from 'path'

// Default colors for categories (Korean)
const categoryColors = {
  '핵심 개념': '#00d4ff',
  '모델': '#00ffcc',
  '아키텍처': '#fbbf24',
  '데이터': '#a3e635',
  '인프라': '#818cf8',
  '기법': '#e879f9',
  '응용': '#f59e0b',
  '안전': '#dc2626',
  // English fallbacks
  'Core': '#00d4ff',
  'Model': '#00ffcc',
  'Architecture': '#fbbf24',
  'Data': '#a3e635',
  'Infrastructure': '#818cf8',
  'Technique': '#e879f9',
  'Application': '#f59e0b',
  'Safety': '#dc2626',
}

// Color palette for nodes without explicit colors
const colorPalette = [
  '#00d4ff', '#7c3aed', '#f472b6', '#00ffcc', '#fbbf24',
  '#fb923c', '#a3e635', '#22d3ee', '#818cf8', '#e879f9',
  '#f43f5e', '#14b8a6', '#8b5cf6', '#10b981', '#f59e0b',
]

function parseConnections(connectionStr) {
  if (!connectionStr) return []
  return connectionStr
    .split(',')
    .map(c => c.trim().toLowerCase().replace(/\s+/g, '-'))
    .filter(c => c.length > 0)
}

function generateId(term) {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function readExcelFile(filePath) {
  const workbook = XLSX.readFile(filePath)
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  return XLSX.utils.sheet_to_json(worksheet)
}

function readCsvFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8')
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  })
}

function convertToGlossary(data) {
  const nodes = []
  const categories = {}
  let colorIndex = 0

  data.forEach((row, index) => {
    const term = row.term || row.Term || row['용어'] || ''
    const fullName = row.fullName || row.FullName || row['전체명'] || term
    const category = row.category || row.Category || row['카테고리'] || 'General'
    const description = row.description || row.Description || row['설명'] || ''
    const connections = row.connections || row.Connections || row['연결'] || ''
    const id = row.id || row.ID || generateId(term)
    let color = row.color || row.Color || row['색상']

    if (!term) return // Skip empty rows

    // Generate color if not provided
    if (!color) {
      color = categoryColors[category] || colorPalette[colorIndex % colorPalette.length]
      colorIndex++
    }

    // Add to categories
    if (!categories[category]) {
      categories[category] = {
        color: categoryColors[category] || colorPalette[Object.keys(categories).length % colorPalette.length],
        description: `${category} related concepts`
      }
    }

    nodes.push({
      id,
      term,
      fullName,
      category,
      description,
      connections: parseConnections(connections),
      color,
    })
  })

  return { nodes, categories }
}

function main() {
  const args = process.argv.slice(2)

  if (args.length < 1) {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║  AETHER-NODE: Excel/CSV to JSON Converter                    ║
╚══════════════════════════════════════════════════════════════╝

Usage: node scripts/excelToJson.js <input-file> [output-file]

Arguments:
  input-file   Path to Excel (.xlsx, .xls) or CSV file
  output-file  Output JSON path (default: src/data/glossary.json)

Expected columns in your spreadsheet:
  - id          Unique identifier (auto-generated if missing)
  - term        Short display name (required)
  - fullName    Full name of the concept
  - category    Category grouping
  - description Full description text
  - connections Comma-separated related term IDs
  - color       Hex color code (optional)

Example:
  node scripts/excelToJson.js data/ai-terms.xlsx
  node scripts/excelToJson.js data/terms.csv src/data/glossary.json
    `)
    process.exit(0)
  }

  const inputFile = args[0]
  const outputFile = args[1] || 'src/data/glossary.json'

  if (!fs.existsSync(inputFile)) {
    console.error(`Error: Input file not found: ${inputFile}`)
    process.exit(1)
  }

  const ext = path.extname(inputFile).toLowerCase()
  let data

  try {
    if (ext === '.csv') {
      data = readCsvFile(inputFile)
    } else if (ext === '.xlsx' || ext === '.xls') {
      data = readExcelFile(inputFile)
    } else {
      console.error(`Error: Unsupported file format. Use .xlsx, .xls, or .csv`)
      process.exit(1)
    }

    console.log(`Read ${data.length} rows from ${inputFile}`)

    const glossary = convertToGlossary(data)

    // Ensure output directory exists
    const outputDir = path.dirname(outputFile)
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }

    fs.writeFileSync(outputFile, JSON.stringify(glossary, null, 2), 'utf-8')

    console.log(`
✅ Conversion complete!
   - Nodes: ${glossary.nodes.length}
   - Categories: ${Object.keys(glossary.categories).length}
   - Output: ${outputFile}
    `)

  } catch (error) {
    console.error('Error during conversion:', error.message)
    process.exit(1)
  }
}

main()
