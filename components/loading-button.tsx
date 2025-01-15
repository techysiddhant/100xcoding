import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";
import { forwardRef } from "react";
import LoadingDots from "./icons/loading-dots";

type LoadingButtonProps = ButtonProps & {
    loading?: boolean;
};

const LoadingButton = forwardRef<HTMLButtonElement, LoadingButtonProps>(
    function LoadingButton({ loading, children, ...props }, ref) {
        const { pending } = useFormStatus();

        const isLoading = loading ?? pending;

        return (
            <Button ref={ref} disabled={isLoading} {...props}>
                {
                    loading ? <LoadingDots color="#000000" /> : children
                }
            </Button>
        );
    },
);

LoadingButton.displayName = "LoadingButton";

export { LoadingButton };