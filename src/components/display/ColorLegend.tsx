import { fieldDescriptions, fieldColors } from '../../styles/theme';
import { useTheme } from '../../context/ThemeContext';

const legendFields = ['id', 'pubkey', 'created_at', 'kind', 'tags', 'content', 'sig'];

export function ColorLegend() {
  const { dark } = useTheme();

  return (
    <div className="p-4">
      <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
        NIP-01 Event Fields
      </h3>
      <div className="space-y-2">
        {legendFields.map(field => {
          const c = fieldColors[field];
          const color = c ? (dark ? c.dark : c.light) : '#888';
          return (
            <div key={field} className="flex items-start gap-2.5">
              <span
                className="mt-1 w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: color }}
              />
              <div className="min-w-0">
                <span className="text-sm font-mono font-medium text-gray-800 dark:text-gray-200">
                  {field}
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug">
                  {fieldDescriptions[field]}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
