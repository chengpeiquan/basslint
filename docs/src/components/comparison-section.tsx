import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'blackwork'
import type { ComparisonCell, HomeShowcaseContent } from '../data/home-showcase'
import { SectionHeading } from './showcase-primitives'

const StatusCell = ({
  cell,
  emphasize = false,
  exclusive = false,
}: {
  cell: ComparisonCell
  emphasize?: boolean
  exclusive?: boolean
}) => (
  <span
    className={`inline-flex items-center gap-2 text-xs sm:text-sm ${
      emphasize ? 'font-medium text-foreground' : 'text-muted-foreground'
    }`}
  >
    <span
      aria-hidden="true"
      className={`size-1.5 shrink-0 rounded-full ${
        exclusive
          ? 'bg-emerald-500'
          : cell.level === 'native'
            ? 'bg-foreground/70'
            : cell.level === 'partial'
              ? 'bg-foreground/35'
              : 'bg-border'
      }`}
    />
    <span>{cell.label}</span>
  </span>
)

export const ComparisonSection = ({
  data,
}: {
  data: HomeShowcaseContent['comparison']
}) => (
  <section className="flex w-full min-w-0 flex-col gap-6 sm:gap-8">
    <SectionHeading number="05" data={data} />

    <div className="w-full max-w-full min-w-0 overflow-x-auto rounded-xl border border-border/75 bg-card">
      <Table className="w-full min-w-[600px]">
        <TableHeader>
          <TableRow className="border-border/70 bg-muted/25 hover:bg-muted/25">
            <TableHead className="w-[28%] py-3.5 pl-5 text-xs font-medium text-muted-foreground sm:pl-6">
              {data.columns[0]}
            </TableHead>
            <TableHead className="py-3.5 text-xs font-medium text-muted-foreground">
              {data.columns[1]}
            </TableHead>
            <TableHead className="py-3.5 text-xs font-medium text-muted-foreground">
              {data.columns[2]}
            </TableHead>
            <TableHead className="py-3.5 text-xs font-medium text-muted-foreground">
              {data.columns[3]}
            </TableHead>
            <TableHead className="border-x border-foreground/15 bg-muted/40 py-3.5 pr-5 text-xs font-semibold text-foreground sm:pr-6">
              {data.columns[4]}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((row) => (
            <TableRow
              key={row.capability}
              className="border-border/60 hover:bg-muted/15"
            >
              <TableCell className="py-4 pl-5 font-medium text-foreground sm:pl-6">
                {row.capability}
              </TableCell>
              <TableCell className="py-4">
                <StatusCell cell={row.eslint} />
              </TableCell>
              <TableCell className="py-4">
                <StatusCell cell={row.biome} />
              </TableCell>
              <TableCell className="py-4">
                <StatusCell cell={row.oxc} />
              </TableCell>
              <TableCell className="border-x border-foreground/15 bg-muted/40 py-4 pr-5 sm:pr-6">
                <StatusCell
                  cell={row.basslint}
                  emphasize
                  exclusive={[row.eslint, row.biome, row.oxc].every(
                    (cell) => cell.level === 'none',
                  )}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </section>
)
