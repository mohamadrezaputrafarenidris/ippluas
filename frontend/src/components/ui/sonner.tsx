import { Toaster as Sonner, type ToasterProps } from "sonner"

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "rounded-xl border border-border bg-card text-card-foreground shadow-large",
          title: "font-sans text-sm font-semibold",
          description: "font-sans text-[13px] text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
