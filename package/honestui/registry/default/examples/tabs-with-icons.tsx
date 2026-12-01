import {
  FileText as FileTextIcon,
  Image as ImageIcon,
  Play as PlayIcon,
} from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

export default function TabsWithIcons() {
  return (
    <Tabs defaultValue="images" className="w-full max-w-md gap-4">
      <TabsList aria-label="Files">
        <TabsTab value="images">
          <ImageIcon aria-hidden="true" />
          Images
          <Badge variant="outline">24</Badge>
        </TabsTab>
        <TabsTab value="documents">
          <FileTextIcon aria-hidden="true" />
          Documents
        </TabsTab>
        <TabsTab value="videos" disabled>
          <PlayIcon aria-hidden="true" />
          Videos
        </TabsTab>
      </TabsList>
      <TabsPanel
        value="images"
        className="text-center text-sm text-muted-foreground"
      >
        24 images, 86 MB
      </TabsPanel>
      <TabsPanel
        value="documents"
        className="text-center text-sm text-muted-foreground"
      >
        3 documents, 1.2 MB
      </TabsPanel>
      <TabsPanel value="videos">No videos yet</TabsPanel>
    </Tabs>
  )
}
