import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/registry/default/ui/menubar"

function Menus({ lockFormat = false }: { lockFormat?: boolean }) {
  return (
    <>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Download</MenubarItem>
          <MenubarItem disabled>Rename</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu disabled={lockFormat}>
        <MenubarTrigger>Format</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Bold</MenubarItem>
          <MenubarItem>Italic</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Keyboard shortcuts</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </>
  )
}

export default function MenubarDisabled() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs text-muted-foreground">Format is off</p>
        <Menubar aria-label="Read-only document">
          <Menus lockFormat />
        </Menubar>
      </div>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs text-muted-foreground">The whole bar is off</p>
        <Menubar disabled aria-label="Offline document">
          <Menus />
        </Menubar>
      </div>
    </div>
  )
}
