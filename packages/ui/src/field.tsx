import * as React from 'react';
import { Input } from './input';
import { cn } from './lib/utils';

export interface FieldProps extends React.ComponentProps<'div'> {
	label?: string;
	error?: string;
	inputProps?: React.ComponentProps<typeof Input>;
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
	({ className, label, error, inputProps, children, ...props }, ref) => {
		return (
			<div ref={ref} className={cn('grid w-full items-center gap-1.5', className)} {...props}>
				{label && (
					<label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
						{label}
					</label>
				)}
				{children || <Input {...inputProps} />}
				{error && <p className="text-sm text-destructive">{error}</p>}
			</div>
		);
	},
);
Field.displayName = 'Field';

export { Field };
