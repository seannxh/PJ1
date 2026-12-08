import type { Severity } from '../types'

/** Pre-written sample reviews for the public demo. Nothing here calls GitHub or an AI model. */
export interface DemoFinding {
  line: number
  severity: Severity
  comment: string
  suggestion: string
}

export interface DemoReview {
  id: string
  label: string
  repo: string
  prNumber: number
  title: string
  file: string
  firstLine: number
  /** Lines of the changed file. A leading "+" marks an added line. */
  code: string[]
  summary: string
  findings: DemoFinding[]
}

export const demoReviews: DemoReview[] = [
  {
    id: 'sql',
    label: 'Java · user lookup',
    repo: 'acme/payments-api',
    prNumber: 128,
    title: 'Add user lookup and audit logging',
    file: 'src/UserRepository.java',
    firstLine: 40,
    code: [
      '  public User find(String id) {',
      '+   String sql = "SELECT * FROM users WHERE id = \'" + id + "\'";',
      '+   FileWriter audit = new FileWriter("audit.log", true);',
      '+   audit.write("lookup " + id);',
      '+   return jdbc.queryForObject(sql, mapper);',
      '  }',
    ],
    summary: 'Adds a user lookup with audit logging. The query is built from raw input, so this should not merge as is.',
    findings: [
      { line: 41, severity: 'error', comment: 'The query concatenates user input, which allows SQL injection.', suggestion: 'Bind the value: WHERE id = ? and pass id as a parameter.' },
      { line: 42, severity: 'warning', comment: 'The writer is never closed, so file handles leak and buffered lines can be lost.', suggestion: 'Open it in a try-with-resources block.' },
      { line: 44, severity: 'suggestion', comment: 'A missing user throws instead of returning an empty result.', suggestion: 'Return Optional<User> and handle the empty case.' },
    ],
  },
  {
    id: 'transfer',
    label: 'TypeScript · money transfer',
    repo: 'acme/wallet',
    prNumber: 57,
    title: 'Let users transfer funds between accounts',
    file: 'src/transfer.ts',
    firstLine: 12,
    code: [
      '  export async function transfer(from: string, to: string, amount: number) {',
      '+   const source = await db.account.find(from)',
      '+   if (source.balance < amount) throw new Error("Insufficient funds")',
      '+   await db.account.update(from, { balance: source.balance - amount })',
      '+   await db.account.credit(to, amount)',
      '  }',
    ],
    summary: 'Adds transfers between accounts. Two concurrent requests can spend the same balance, and a failure can lose money.',
    findings: [
      { line: 15, severity: 'error', comment: 'Read-then-write race: two transfers can both pass the balance check and overdraw the account.', suggestion: 'Debit in one conditional update (balance >= amount) or lock the row inside a transaction.' },
      { line: 16, severity: 'error', comment: 'If the credit fails, the debit has already happened and the money disappears.', suggestion: 'Run the debit and credit in a single database transaction.' },
      { line: 14, severity: 'warning', comment: 'A negative amount passes the check and moves money the wrong way.', suggestion: 'Reject amounts that are not positive.' },
    ],
  },
]
