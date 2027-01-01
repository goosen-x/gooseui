// One example feeds Usage, the isolated CSS preview and the CodePen editor.
export const examples = {
  "auth-panel": [
    "AuthPanel",
    `<AuthPanel title="Sign in or register" description="Local demo. No email will be sent.">
      <form style={{ display: "grid", gap: "1rem" }} onSubmit={(event) => {
        event.preventDefault()
        setResult("Email format verified locally.")
      }} onInput={() => setResult("")}>
        <label style={{ display: "grid", gap: "0.5rem" }}>Email
          <Input type="email" placeholder="name@example.com" autoComplete="email" required />
        </label>
        <Button type="submit">Continue</Button>
      </form>
    </AuthPanel>`,
    "Button@button/button Input@input/input",
  ],
  "value-diff": [
    "ValueDiff",
    `<ValueDiff
      beforeTitle="Version 3"
      afterTitle="Version 7"
      items={[
        { id: "price", label: "Price", kind: "changed", before: "$1,250", after: "$1,400" },
        { id: "condition", label: "Condition", kind: "added", after: "Very good, light scratches on the back" },
        { id: "discount", label: "Discount", kind: "removed", before: "10%" },
      ]}
    />`,
  ],
  repeater: [
    "Repeater",
    `<Repeater
      rows={[{ title: "Spring auction" }, { title: "Price guide" }, { title: "Dealer" }]}
      onRowsChange={(rows) => setResult(rows.map((row) => row.title || "New").join(", "))}
      newRow={() => ({ title: "" })}
      rowTitle={(row) => row.title}
    >
      {(row) => <input aria-label="Title" defaultValue={row.title} />}
    </Repeater>`,
  ],
  "filter-builder": [
    "FilterBuilder",
    `<FilterBuilder
      fields={[
        { path: "title", label: "Title", type: "text", operators: ["contains", "is", "unknown"] },
        { path: "price", label: "Price", type: "number", operators: ["gte", "lte"] },
        { path: "status", label: "Status", type: "select", operators: ["is", "is_not"], options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
      ]}
      value={[[{ field: "price", op: "gte", value: "100" }], [{ field: "status", op: "is", value: "draft" }]]}
      onValueChange={(value) => setResult(value.map((group) => group.map((item) => item.field + " " + item.op + " " + (item.value ?? "")).join(" and ")).join(" or "))}
    />`,
  ],
  "card-fan": ["CardFan", `<CardFan />`],
  "star-field": [
    "StarField",
    `<div style={{ position: "relative", isolation: "isolate", minHeight: "18rem", width: "100%", borderRadius: "var(--radius)", border: "0.0625rem solid var(--border)" }}>
      <StarField />
    </div>`,
  ],
  "contact-popover": [
    "ContactPopover",
    `<ContactPopover
      align="start"
      title="Leave a request"
      description="We will call you back and help you choose a course."
      consents={[
        { name: "consent", required: true, label: <>I agree to the <a href="#privacy">privacy policy</a></> },
      ]}
      onSubmit={async (data) => {
        // Replace the pause with your request, or pass endpoint="/api/request".
        await new Promise((done) => setTimeout(done, 300))
        if (data.get("name") === "fail") throw new Error("Not sent")
        setResult("Sent: " + [...data.keys()].join(", "))
      }}
    >
      Contact us
    </ContactPopover>`,
  ],
  "cart-popover": [
    "CartPopover",
    `<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0.5rem 0.5rem 1rem", border: "0.0625rem solid var(--border)", borderRadius: "0.625rem" }}>
      <strong>Arkelmo</strong>
      <CartPopover
        checkoutHref="#checkout"
        cartHref="#cart"
        onQuantityChange={(id, quantity) => setResult(id + ": " + quantity)}
        onRemove={(id) => setResult(id + ": removed")}
        defaultItems={[
          { id: "web", title: "Web Development Basics", note: "Online course, 8 weeks", price: 180, quantity: 1, href: "#web", image: "https://gooseui.pro/demo/corner-badge/course.webp" },
          { id: "podcast", title: "Podcast Workbook", note: "Printed, 96 pages", price: 24.1, quantity: 2, href: "#podcast", image: "https://gooseui.pro/demo/corner-badge/product-headphones.webp" },
        ]}
      />
    </div>`,
  ],
  "category-hero": [
    "CategoryHero",
    `<CategoryHero items={[
      { id: "read", label: "Read", title: "Books", description: "Novels and stories.", count: 18 },
      { id: "listen", label: "Listen", title: "Audio", description: "Read by authors.", count: 6 },
    ]} />`,
  ],
  "announcement-bar": [
    "AnnouncementBar",
    `<div style={{ display: "grid", gap: "1rem" }}>
      <AnnouncementBar
        badge="−30%"
        endsAt={Date.now() + 2.6 * 86400000}
        action={<a href="#courses">See courses</a>}
        storageKey="css-preview-bar"
      >
        Winter sale on all courses
      </AnnouncementBar>
      <AnnouncementBar tone="inverted" href="#workshops">Spring workshops are open for booking</AnnouncementBar>
      <AnnouncementBar tone="muted" badge="New" dismissible>
        The studio has a new address. <a href="#map">See the map</a>
      </AnnouncementBar>
      <AnnouncementBar accentColor="var(--destructive)" sticky>Your own accent color</AnnouncementBar>
    </div>`,
  ],
  "status-headline": [
    "StatusHeadline",
    `<div style={{ display: "grid", gap: "1.5rem" }}>
      <StatusHeadline
        tone="success"
        title="All is well, you can close this page"
        description="The last order came five minutes ago."
      />
      <StatusHeadline
        tone="danger"
        title="Backups of the course videos have not run since Thursday, and the storage will be full in two days"
        description="Delete old recordings or add space, then the copies will start by themselves."
        action={<a href="#space">Free up space</a>}
      />
      <StatusHeadline tone="warning" title="The certificate of the shop expires on Sunday" />
      <StatusHeadline tone="question" title="Which price goes on the winter course?" />
      <StatusHeadline
        tone="pending"
        title="Too early to judge the new checkout"
        description="It needs 200 orders, 64 came so far."
        as="h3"
        toneLabel="Not yet"
      />
    </div>`,
  ],
  "attention-list": [
    "AttentionList, AttentionItem",
    `<AttentionList limit={3}>
      <AttentionItem
        tone="danger"
        title="The newsletter did not go out"
        description="1,200 readers have been waiting since 10:00"
        linkLabel="Newsletter"
        href="#newsletter"
      />
      <AttentionItem description="What is left will do for two lessons" linkLabel="Supplies" asChild>
        <a href="#supplies">The ceramics workshop is running out of clay</a>
      </AttentionItem>
      <AttentionItem
        title="The export of orders stopped halfway"
        description="The connection broke at 14:20"
        action={<button type="button" style={{ padding: "0.25rem 0.75rem", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem", background: "var(--background)", color: "var(--foreground)", font: "inherit", fontSize: "0.875rem", cursor: "pointer" }}>Try again</button>}
      />
      <AttentionItem
        tone="question"
        title="A student asks to move a lesson to Thursday"
        description="The answer is needed before Monday"
        linkLabel="Messages"
        href="#messages"
      />
      <AttentionItem
        tone="question"
        title="The teacher sent a new lesson plan"
        description="Look through it before it goes to the students"
        linkLabel="Plans"
        href="#plans"
      />
    </AttentionList>`,
  ],
  "stat-card": [
    "StatCard",
    `<div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))" }}>
      <StatCard
        label="Orders this week"
        value={1284}
        change={12}
        description="vs last week"
        href="#orders"
        chart={
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" role="img" aria-label="From 148 to 213 orders a day" style={{ display: "block", inlineSize: "100%", blockSize: "2rem", color: "var(--muted-foreground)", overflow: "visible" }}>
            <path d="M0 18 17 12 33 14 50 8 67 5 83 6 100 2" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        }
      />
      <StatCard label="Refunds" value={9} change={50} goodWhen="down" description="vs last week" />
      <StatCard label="Revenue this year" value="$1,284,567.00" change={-2} description="vs last year" />
      <StatCard label="Visits" state="loading" change={10} description="vs last week" />
      <StatCard label="Bank payments" value={null} description="The report comes at 18:00" />
      <StatCard value={0} change="−2" goodWhen="none" description="since yesterday" asChild>
        <a href="#refunds">Refunds today</a>
      </StatCard>
    </div>`,
  ],
  sparkline: [
    "Sparkline",
    `<div style={{ display: "grid", gap: "2rem", maxInlineSize: "20rem", paddingBlockStart: "1.5rem" }}>
      <Sparkline
        label="Visits"
        points={[
          { label: "Mon", value: 820 },
          { label: "Tue", value: 910 },
          { label: "Wed", value: 870 },
          { label: "Thu", value: 990 },
          { label: "Fri", value: 1040 },
        ]}
      />
      <Sparkline
        label="Room temperature"
        tone="info"
        fill
        formatValue={(value) => value + " °C"}
        points={[
          { label: "Mon", value: 20.4 },
          { label: "Tue", value: null },
          { label: "Wed", value: 21 },
          { label: "Thu", value: null },
          { label: "Fri", value: 20.6 },
          { label: "Sat", value: 20.2 },
        ]}
      />
      <Sparkline
        label="Rating"
        tone="success"
        minSpan={0.5}
        points={[{ label: "Mon", value: 4.82 }, { label: "Tue", value: 4.83 }, { label: "Wed", value: 4.81 }]}
      />
      <Sparkline label="Refunds" tone="danger" points={[{ label: "Mon", value: 2 }]} />
      <Sparkline label="Orders" points={[]} />
    </div>`,
  ],
  "infinite-grid": [
    "InfiniteGrid",
    `<InfiniteGrid items={["trefoil", "wave", "links", "star", "knot", "curl", "bloom"].map((name) => ({
      id: name,
      label: name,
      href: "#" + name,
      content: <img src={"https://skillquiz.ru/images/figures/" + name + "-still.webp"} alt="" />,
    }))} />`,
  ],
  "3d-decorations": ["Decoration3D", `<Decoration3D shape="trefoil" />`],
  empty: [
    "Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyIcon, EmptyMedia",
    `<Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><EmptyIcon name="inbox" /></EmptyMedia>
        <EmptyTitle>Inbox zero</EmptyTitle>
        <EmptyDescription>All caught up. New messages will appear here.</EmptyDescription>
      </EmptyHeader>
    </Empty>`,
  ],
  "slide-to-confirm": [
    "SlideToConfirm",
    `<SlideToConfirm label="Slide to publish" completedLabel="Published" resetAfter={2500} />`,
  ],
  "loading-overlay": [
    "LoadingOverlay",
    `<LoadingOverlay loading variant="dots" message="Saving changes">
      <div style={{ minHeight: "10rem" }} />
    </LoadingOverlay>`,
  ],
  "date-picker": ["DatePicker", `<DatePicker clearable />`],
  "hover-card": [
    "HoverCard, HoverCardTrigger, HoverCardContent",
    `<HoverCard openDelay={200}>
      <HoverCardTrigger>@gooselabs</HoverCardTrigger>
      <HoverCardContent>GooseUI · Open source components for React.</HoverCardContent>
    </HoverCard>`,
  ],
  attachment: [
    "Attachment, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions",
    `<Attachment>
      <AttachmentContent>
        <AttachmentTitle>Release notes.txt</AttachmentTitle>
        <AttachmentDescription>Plain text · 18 bytes</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <a download="notes.txt" href="data:text/plain,GooseUI%20release%2016">Download</a>
      </AttachmentActions>
    </Attachment>`,
  ],
  bubble: [
    "Bubble, BubbleContent, BubbleReaction, BubbleReactions",
    `<Bubble>
      <BubbleContent>Shall we ship it?</BubbleContent>
      <BubbleReactions><BubbleReaction aria-label="Like">👍</BubbleReaction></BubbleReactions>
    </Bubble>`,
  ],
  message: [
    "Message, MessageAvatar, MessageHeader, MessageAuthor, MessageContent, MessageFooter",
    `<Message>
      <MessageAvatar>AM</MessageAvatar>
      <div>
        <MessageHeader><MessageAuthor>Alex Morgan</MessageAuthor></MessageHeader>
        <MessageContent>The new designs are ready to review.</MessageContent>
        <MessageFooter>Just now</MessageFooter>
      </div>
    </Message>`,
  ],
  marker: [
    "Marker, MarkerContent",
    `<Marker variant="separator"><MarkerContent>Unread messages</MarkerContent></Marker>`,
  ],
  trace: [
    "Trace, TraceItem, TraceTrigger, TraceTitle, TraceContent",
    `<Trace>
      <TraceItem status="success">
        <TraceTrigger><TraceTitle>Build complete</TraceTitle></TraceTrigger>
        <TraceContent>All checks passed.</TraceContent>
      </TraceItem>
    </Trace>`,
  ],
  "message-scroller": [
    "MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerJump",
    `<MessageScroller initialFollow="never">
      <MessageScrollerViewport>
        <MessageScrollerContent>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} data-message-id={i}>Message {i + 1}</div>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerJump />
    </MessageScroller>`,
  ],
  questionnaire: [
    "Questionnaire",
    `<Questionnaire
      items={[{ name: "delivery", prompt: "How should we deliver your order?", required: true,
        choices: [{ value: "courier", label: "Courier" }, { value: "pickup", label: "Pick up" }] }]}
      onSubmit={() => setResult("Preference saved")}
    />`,
  ],
  "code-block": [
    "CodeBlock",
    `<CodeBlock language="js" lineNumbers title="greeting.js"
      code={'const greeting = "Hello, GooseUI!"\\nconsole.log(greeting)'} />`,
  ],
  "split-button": [
    "SplitButton",
    `<SplitButton
      onClick={() => setResult("Saved")}
      actions={[{ id: "copy", label: "Save a copy", onSelect: () => setResult("Copy saved") }]}
    >Save</SplitButton>`,
  ],
  "weekly-hours": ["WeeklyHours", `<WeeklyHours name="hours" />`],
  "dynamic-grid-gallery": [
    "DynamicGridGallery",
    `<DynamicGridGallery items={["coast", "desert", "forest", "mountain", "ocean", "dunes"].map(name => ({
      src: "https://gooseui.pro/demo/dynamic-grid-gallery/" + name + ".jpg",
      alt: name,
    }))} />`,
  ],
  button: [
    "Button",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      <Button onClick={() => setResult("Saved")}>Save</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="secondary" size="sm">Small</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>`,
  ],
  badge: [
    "Badge, BadgeCount, BadgeRemove",
    `<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
      <Badge>New</Badge>
      <Badge variant="success" dot>Active</Badge>
      <Badge variant="danger" dot>Failed</Badge>
      <Badge variant="status" dot="pulse" tone="danger">Live</Badge>
      <Badge variant="outline">Design<BadgeRemove onClick={() => setResult("Tag removed")} /></Badge>
      <Badge asChild variant="secondary"><a href="#changelog">v2.4</a></Badge>
      <BadgeCount count={128} />
    </div>`,
  ],
  card: [
    "Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter",
    `<Card>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Everything a small team needs.</CardDescription>
        <CardAction><a href="#plans">Compare</a></CardAction>
      </CardHeader>
      <CardContent>Unlimited projects, shared tokens and priority support.</CardContent>
      <CardFooter>$12 per seat / month</CardFooter>
    </Card>`,
  ],
  input: [
    "Input",
    `<div style={{ display: "grid", gap: "0.75rem" }}>
      <Input type="email" placeholder="you@example.com" aria-label="Email" />
      <Input aria-label="Invalid" aria-invalid="true" defaultValue="not-an-email" />
      <Input aria-label="Disabled" disabled placeholder="Disabled" />
    </div>`,
  ],
  separator: [
    "Separator",
    `<div>
      <p>Account</p>
      <Separator />
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", blockSize: "1.5rem", marginBlockStart: "1rem" }}>
        <span>Blog</span><Separator orientation="vertical" /><span>Docs</span><Separator orientation="vertical" /><span>Source</span>
      </div>
    </div>`,
  ],
  kbd: [
    "Kbd, KbdGroup, KbdEnterIcon",
    `<p>
      Search with <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>, confirm with <Kbd><KbdEnterIcon /></Kbd>
    </p>`,
  ],
  spinner: [
    "Spinner",
    `<div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <Spinner />
      <Spinner label="Uploading" style={{ inlineSize: "2rem", blockSize: "2rem", color: "var(--primary)" }} />
    </div>`,
  ],
  "aspect-ratio": [
    "AspectRatio",
    `<AspectRatio ratio={16 / 9} style={{ borderRadius: "0.5rem" }}>
      <img src="https://gooseui.pro/demo/dynamic-grid-gallery/coast.jpg" alt="Coast at sunset" />
    </AspectRatio>`,
  ],
  alert: [
    "Alert, AlertTitle, AlertDescription, AlertAction",
    `<div style={{ display: "grid", gap: "0.75rem" }}>
      <Alert icon={<span>i</span>}>
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>You can add components with the CLI.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription><p>Check your card details and try again.</p></AlertDescription>
      </Alert>
      <Alert variant="warning" role="note">
        <AlertTitle>The storage is almost full, backups may stop on Friday</AlertTitle>
        <AlertDescription>92% of 500 GB is in use.</AlertDescription>
        <AlertAction><a href="#storage">Free up space</a></AlertAction>
      </Alert>
    </div>`,
  ],
  typography: [
    "Typography",
    `<article>
      <Typography variant="h2">The goose and the garden</Typography>
      <Typography variant="lead">A short story about tokens.</Typography>
      <Typography affects="withPMargin">Use <Typography variant="code">--primary</Typography> for the brand colour and <Typography variant="highlight">keep contrast</Typography>.</Typography>
      <Typography variant="blockquote">Design is how it works.</Typography>
    </article>`,
  ],
  checkbox: [
    "Checkbox",
    `<div style={{ display: "grid", gap: "0.75rem" }}>
      <Checkbox label="Email me product news" defaultChecked />
      <Checkbox label="Delete account data" variant="destructive" size="sm" />
      <Checkbox label="Disabled" disabled />
    </div>`,
  ],
  radio: [
    "Radio",
    `<fieldset style={{ display: "grid", gap: "0.5rem", border: 0, padding: 0 }}>
      <legend>Delivery</legend>
      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}><Radio name="delivery" value="courier" defaultChecked /> Courier</label>
      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}><Radio name="delivery" value="pickup" /> Pick up</label>
    </fieldset>`,
  ],
  toggle: [
    "Toggle",
    `<div style={{ display: "flex", gap: "0.5rem" }}>
      <Toggle aria-label="Bold" onPressedChange={(on) => setResult(on ? "Bold on" : "Bold off")}><b>B</b></Toggle>
      <Toggle variant="outline" defaultPressed>Italic</Toggle>
    </div>`,
  ],
  "toggle-group": [
    "ToggleGroup, ToggleGroupItem",
    `<ToggleGroup type="single" defaultValue="week" aria-label="Range" onValueChange={(v) => setResult("Range: " + v)}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>`,
  ],
  progress: [
    "Progress",
    `<div style={{ display: "grid", gap: "1rem" }}>
      <Progress value={64} aria-label="Upload" />
      <Progress value={11} max={10} aria-label="Team seats" />
      <Progress aria-label="Loading" />
    </div>`,
  ],
  avatar: [
    "Avatar, AvatarImage, AvatarFallback",
    `<div style={{ display: "flex", gap: "0.75rem" }}>
      <Avatar><AvatarImage src="https://github.com/shadcn.png" alt="shadcn" /><AvatarFallback>CN</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>AM</AvatarFallback></Avatar>
    </div>`,
  ],
  skeleton: [
    "Skeleton, SkeletonGroup, SkeletonText",
    `<SkeletonGroup style={{ display: "flex", gap: "1rem" }}>
      <Skeleton shape="circle" />
      <SkeletonText lines={3} style={{ flex: 1 }} />
    </SkeletonGroup>`,
  ],
  table: [
    "Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption",
    `<Table>
      <TableCaption>Recent invoices</TableCaption>
      <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Status</TableHead><TableHead>Method</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow><TableCell>INV001</TableCell><TableCell>Paid</TableCell><TableCell>Credit card</TableCell><TableCell>$250.00</TableCell></TableRow>
        <TableRow data-state="selected"><TableCell>INV002</TableCell><TableCell>Pending</TableCell><TableCell>Bank transfer</TableCell><TableCell>$150.00</TableCell></TableRow>
        <TableRow><TableCell>INV003</TableCell><TableCell>Unpaid</TableCell><TableCell>PayPal</TableCell><TableCell>$350.00</TableCell></TableRow>
      </TableBody>
      <TableFooter><TableRow><TableCell colSpan={3}>Total</TableCell><TableCell>$750.00</TableCell></TableRow></TableFooter>
    </Table>`,
  ],
  "button-group": [
    "ButtonGroup, ButtonGroupText",
    `<ButtonGroup aria-label="Pages">
      <Button variant="outline" onClick={() => setResult("Previous")}>Previous</Button>
      <ButtonGroupText>2 / 9</ButtonGroupText>
      <Button variant="outline" onClick={() => setResult("Next")}>Next</Button>
    </ButtonGroup>`,
    "Button@button/button",
  ],
  item: [
    "Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions",
    `<ItemGroup>
      <Item variant="outline">
        <ItemMedia variant="icon"><span aria-hidden="true">✓</span></ItemMedia>
        <ItemContent>
          <ItemTitle>Two-factor authentication</ItemTitle>
          <ItemDescription>Protect your account with a second step.</ItemDescription>
        </ItemContent>
        <ItemActions><a href="#security">Set up</a></ItemActions>
      </Item>
      <Item href="#profile" size="sm">
        <ItemContent><ItemTitle>Profile</ItemTitle></ItemContent>
      </Item>
    </ItemGroup>`,
  ],
  field: [
    "Field, FieldLabel, FieldDescription, FieldError",
    `<Field>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" required aria-describedby="email-hint" placeholder="you@example.com" />
      <FieldDescription id="email-hint">We never share it.</FieldDescription>
      <FieldError>Enter a valid email</FieldError>
    </Field>`,
    "Input@input/input",
  ],
  form: [
    "Form, FormActions",
    `<Form onSubmit={(e) => { e.preventDefault(); setResult("Sent") }}>
      <Field>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" required minLength={2} />
        <FieldError>At least two characters</FieldError>
      </Field>
      <FormActions><Button type="submit">Send</Button></FormActions>
    </Form>`,
    "Field,FieldLabel,FieldError@field/field Input@input/input Button@button/button",
  ],
  "input-group": [
    "InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupButton",
    `<InputGroup>
      <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
      <InputGroupInput aria-label="Website" placeholder="example.com" />
      <InputGroupAddon><InputGroupButton onClick={() => setResult("Copied")}>Copy</InputGroupButton></InputGroupAddon>
    </InputGroup>`,
  ],
  breadcrumb: [
    "Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbEllipsis",
    `<div style={{ display: "grid", gap: "1rem" }}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbLink href="#components">Components</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Breadcrumb variant="pill" separator="slash">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="#docs">Docs</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbPage>Install</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>`,
  ],
  collapsible: [
    "Collapsible, CollapsibleTrigger, CollapsibleContent",
    `<Collapsible>
      <CollapsibleTrigger>Show release notes</CollapsibleTrigger>
      <CollapsibleContent>
        <p>Version 2.4 adds CSS Modules drafts and a new date picker.</p>
      </CollapsibleContent>
    </Collapsible>`,
  ],
  "scroll-container": [
    "ScrollContainer",
    `<ScrollContainer height={160} tabIndex={0} aria-label="Changelog">
      {Array.from({ length: 12 }, (_, i) => <p key={i} style={{ margin: "0.5rem" }}>Release {12 - i}.0</p>)}
    </ScrollContainer>`,
  ],
  tabs: [
    "Tabs, TabsList, TabsTrigger, TabsContent",
    `<Tabs defaultValue="account">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="account">Change your name and email.</TabsContent>
      <TabsContent value="password">Update your password.</TabsContent>
      <TabsContent value="team">Invite people to your workspace.</TabsContent>
    </Tabs>`,
  ],
  "adaptive-grid": [
    "AdaptiveGrid, AdaptiveCard",
    `<AdaptiveGrid minCardWidth={200}>
      <AdaptiveCard title="Coast" image="https://gooseui.pro/demo/dynamic-grid-gallery/coast.jpg">Cliffs and a quiet beach.</AdaptiveCard>
      <AdaptiveCard title="Notes">A card without an image stays a single column.</AdaptiveCard>
    </AdaptiveGrid>`,
  ],
  "masonry-grid": [
    "MasonryGrid, MasonryItem",
    `<MasonryGrid minColumnWidth={140} gap={12}>
      {[6, 9, 5, 8, 7, 10].map((h, i) => (
        <MasonryItem key={i} style={{ blockSize: h + "rem", borderRadius: "0.5rem", background: "var(--muted)" }} />
      ))}
    </MasonryGrid>`,
  ],
  tooltip: [
    "Tooltip, TooltipTrigger, TooltipContent",
    `<Tooltip>
      <TooltipTrigger>Hover or focus me</TooltipTrigger>
      <TooltipContent side="bottom">Saved 2 minutes ago</TooltipContent>
    </Tooltip>`,
  ],
  hint: [
    "Hint",
    `<div style={{ display: "flex", gap: "1rem", paddingBlock: "2rem" }}>
      <Hint content="Copy link"><button type="button" aria-label="Copy link" style={{ cursor: "pointer" }}>⧉</button></Hint>
      <Hint content="quarterly-report-final-v3.pdf" side="bottom"><span tabIndex={0}>quarterly-report…</span></Hint>
    </div>`,
  ],
  "dropdown-menu": [
    "DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem",
    `<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Open menu</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onSelect={() => setResult("Profile")}>Profile</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setResult("Settings")}>Settings</DropdownMenuItem>
        <DropdownMenuItem disabled>Billing</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setResult("Log out")}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>`,
    "Button@button/button",
  ],
  dialog: [
    "Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose",
    `<Dialog onOpenChange={(open) => setResult(open ? "Opened" : "Closed")}>
      <DialogTrigger asChild>
        <Button variant="outline">Edit profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Change your display name. Saved changes appear on your public page.</DialogDescription>
        </DialogHeader>
        <Input aria-label="Display name" defaultValue="Alex Goose" />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>`,
    "Button@button/button Input@input/input",
  ],
  sheet: [
    "Sheet, SheetTrigger, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, SheetClose",
    `<Sheet onOpenChange={(open) => setResult(open ? "Opened" : "Closed")}>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the list of projects.</SheetDescription>
        </SheetHeader>
        <div style={{ display: "grid", gap: "0.5rem", paddingInline: "1rem" }}>
          <Checkbox label="Active" defaultChecked />
          <Checkbox label="Archived" />
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Apply</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>`,
    "Button@button/button Checkbox@checkbox/checkbox",
  ],
  popover: [
    "Popover, PopoverTrigger, PopoverContent, PopoverClose",
    `<Popover onOpenChange={(open) => setResult(open ? "Opened" : "Closed")}>
      <PopoverTrigger asChild>
        <Button variant="outline">Dimensions</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <strong>Dimensions</strong>
          <Input aria-label="Width" defaultValue="100%" />
          <PopoverClose asChild>
            <Button size="sm">Done</Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>`,
    "Button@button/button Input@input/input",
  ],
  "alert-dialog": [
    "AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel",
    `<AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete project</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>This removes the project and its files. You cannot undo it.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setResult("Cancelled")}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => setResult("Deleted")}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>`,
    "Button@button/button",
  ],
  drawer: [
    "Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription, DrawerClose",
    `<Drawer onOpenChange={(open) => setResult(open ? "Opened" : "Closed")}>
      <DrawerTrigger asChild>
        <Button variant="outline">Share</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share project</DrawerTitle>
          <DrawerDescription>Anyone with the link can view it.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Copy link</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>`,
    "Button@button/button",
  ],
  "hover-scroll-screenshot": [
    "HoverScrollScreenshot",
    `<div style={{ maxInlineSize: "20rem" }}>
      <HoverScrollScreenshot
        src="https://gooseui.pro/demo/hover-scroll-screenshot/landing.svg"
        alt="Landing page of a design tool, full height"
        duration={4000}
      />
    </div>`,
  ],
  "step-progress": [
    "StepProgress",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "24rem" }}>
      <StepProgress step={2} total={5} />
      <StepProgress step={4} total={5} animated={false} label="Onboarding: step {step} of {total}" />
    </div>`,
  ],
  "scroll-progress": [
    "ScrollProgress",
    `<div tabIndex={0} aria-label="Release notes" style={{ blockSize: "10rem", overflowY: "auto", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem" }}>
      <ScrollProgress target="nearest" gradient showPercent />
      <div style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        {["Faster search", "Dark theme for charts", "Keyboard shortcuts", "Export to CSV", "Better offline mode", "Smaller bundles"].map((note) => (
          <p key={note} style={{ margin: 0 }}>{note}: scroll the box to fill the bar at the top.</p>
        ))}
      </div>
    </div>`,
  ],
  "relative-time": [
    "RelativeTime",
    `<ul style={{ display: "grid", gap: "0.5rem", margin: 0, paddingInlineStart: "1.25rem" }}>
      <li>Deployed <RelativeTime date={Date.now() - 3 * 60_000} /></li>
      <li>Last backup <RelativeTime date={Date.now() - 3 * 86_400_000} staleAfter={86_400_000} staleLabel="outdated" /></li>
      <li>Last restore <RelativeTime date={null} fallback="never" /></li>
      <li>Renews <RelativeTime date={Date.now() + 14 * 86_400_000} /></li>
    </ul>`,
  ],
  "sliding-number": [
    "SlidingNumber",
    `<div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "2rem" }}>
      <button type="button" aria-label="Decrease" onClick={() => setResult((n) => String(Math.max(0, Number(n || 128) - 7)))} style={{ cursor: "pointer", fontSize: "1rem" }}>−7</button>
      <SlidingNumber value={Number(result || 128)} />
      <button type="button" aria-label="Increase" onClick={() => setResult((n) => String(Number(n || 128) + 7))} style={{ cursor: "pointer", fontSize: "1rem" }}>+7</button>
    </div>`,
  ],
  "paint-roller-loader": [
    "PaintRollerLoader",
    `<div style={{ display: "flex", gap: "2rem", alignItems: "end", flexWrap: "wrap" }}>
      <PaintRollerLoader label="Applying theme…" />
      <PaintRollerLoader size={96} duration={1800} />
    </div>`,
  ],
  "ripple-loader": [
    "RippleLoader",
    `<div style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
      <RippleLoader />
      <RippleLoader grid={4} origin="top-left" shape="circle" />
      <RippleLoader size={64} grid={5} shape="square" label="Loading results" />
    </div>`,
  ],
  "copy-button": [
    "CopyButton",
    `<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <CopyButton value="npm i gooseui" onCopy={(v) => setResult("Copied: " + v)} />
      <CopyButton variant="label" value="https://gooseui.pro" onCopy={(v) => setResult("Copied: " + v)} />
      <CopyButton variant="label" size="sm" value="#7c3aed" labels={{ copy: "Copy colour" }} />
    </div>`,
  ],
  "copy-field": [
    "CopyField",
    `<div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "26rem" }}>
      <CopyField label="Project ID" value="prj_8Kq2xV1Lm9" mono onCopy={(v) => setResult("Copied: " + v)} />
      <CopyField label="API key" value="sk_live_51Hx9a2b3c4d5e6f" displayValue="sk_live_••••••••5e6f" mono />
    </div>`,
  ],
  "animated-timer": ["AnimatedTimer", `<AnimatedTimer />`],
  "digital-clock": [
    "DigitalClock",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <DigitalClock />
      <DigitalClock showSeconds={false} use24Hour={false} timeZone="Asia/Tokyo" />
    </div>`,
  ],
  "stacking-cards": [
    "StackingCardsContainer, StackingCard",
    `<div tabIndex={0} aria-label="Release plan" style={{ blockSize: "18rem", overflowY: "auto", padding: "1rem", border: "0.0625rem solid var(--border)", borderRadius: "0.75rem" }}>
      <StackingCardsContainer stickyTop={8} stackOffset={12} endSpace={160}>
        {["Plan", "Design", "Build", "Ship"].map((step, i) => (
          <StackingCard key={step}>
            <div style={{ padding: "1.25rem", minBlockSize: "8rem" }}>
              <strong>{i + 1}. {step}</strong>
              <p style={{ margin: "0.5rem 0 0", color: "var(--muted-foreground)" }}>Scroll the box: each card sticks a little lower than the one before.</p>
            </div>
          </StackingCard>
        ))}
      </StackingCardsContainer>
    </div>`,
  ],
  "silhouette-reveal": [
    "SilhouetteReveal",
    `<div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <div style={{ inlineSize: "7.5rem" }}>
      <SilhouetteReveal
        src={"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="66" r="40" fill="#8b5a3c"/><path d="M28 40 20 12l30 16zM92 40l8-28-30 16z" fill="#6b4129"/><circle cx="46" cy="58" r="13" fill="#f2dcb3"/><circle cx="74" cy="58" r="13" fill="#f2dcb3"/><circle cx="46" cy="58" r="7" fill="#2b2118"/><circle cx="74" cy="58" r="7" fill="#2b2118"/><path d="M54 72h12l-6 10z" fill="#e9a23b"/></svg>')}
        alt="An owl"
        labels={{ reveal: "Reveal the owl" }}
      />
      </div>
      <span style={{ color: "var(--muted-foreground)" }}>Who is it? Click to reveal.</span>
    </div>`,
  ],
  "range-slider": [
    "RangeSlider",
    `<div style={{ display: "grid", gap: "1.5rem", maxInlineSize: "22rem" }}>
      <RangeSlider
        min={0}
        max={500}
        step={10}
        minGap={20}
        defaultValue={[80, 320]}
        formatValue={(v) => "$" + v}
        labels={{ min: "Minimum price", max: "Maximum price" }}
        onValueChange={([lo, hi]) => setResult("$" + lo + " – $" + hi)}
      />
      <RangeSlider defaultValue={[20, 60]} disabled labels={{ min: "From", max: "To" }} />
    </div>`,
  ],
  "language-switcher": [
    "LanguageSwitcher",
    `<div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
      <LanguageSwitcher
        value={result || "en"}
        onValueChange={(code) => setResult(code)}
        languages={[
          { code: "en", label: "English" },
          { code: "de", label: "Deutsch" },
          { code: "ja", label: "日本語" },
        ]}
      />
      <div style={{ inlineSize: "12rem" }}>
        <LanguageSwitcher
          variant="select"
          value={result || "en"}
          onValueChange={(code) => setResult(code)}
          align="start"
          languages={[
            { code: "en", label: "English" },
            { code: "de", label: "Deutsch" },
            { code: "ja", label: "日本語" },
          ]}
        />
      </div>
    </div>`,
  ],
  "progress-ring": [
    "ProgressRing",
    `<div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <ProgressRing value={Number(result || 35)} label="Upload" thresholds={[{ from: 0, color: "var(--primary)" }, { from: 80, color: "var(--success)" }]} />
      <ProgressRing value={72} size={88} thickness={8} label="Storage used" />
      <ProgressRing indeterminate label="Syncing" />
      <button type="button" onClick={() => setResult((v) => String(Math.min(100, Number(v || 35) + 25)))} style={{ cursor: "pointer" }}>+25%</button>
    </div>`,
  ],
  rating: [
    "Rating",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <Rating defaultValue={3} allowClear labels={{ group: "Rate this recipe" }} onValueChange={(v) => setResult(v === null ? "No rating" : v + " of 5")} />
      <Rating shape="sparkle" size="lg" defaultValue={4} labels={{ group: "Rate the support" }} />
      <Rating readOnly value={3.6} size="sm" />
    </div>`,
  ],
  "rating-breakdown": [
    "RatingBreakdown",
    `<div style={{ maxInlineSize: "34rem" }}>
      <RatingBreakdown counts={[12, 9, 34, 120, 310]} />
    </div>`,
  ],
  marquee: [
    "Marquee",
    `<div style={{ display: "grid", gap: "1rem" }}>
      <Marquee pauseOnHover duration={18} aria-label="Products">
        {["Studio", "Cloud", "Pay", "Maps", "Care", "Labs"].map((name) => (
          <span key={name} style={{ fontWeight: 600, fontSize: "1.125rem", whiteSpace: "nowrap" }}>{name}</span>
        ))}
      </Marquee>
      <Marquee reverse duration={24} gap="0.75rem" fade={24}>
        {["#design", "#react", "#css", "#a11y", "#motion", "#tokens"].map((tag) => (
          <span key={tag} style={{ padding: "0.25rem 0.75rem", border: "0.0625rem solid var(--border)", borderRadius: "999rem", fontSize: "0.875rem" }}>{tag}</span>
        ))}
      </Marquee>
    </div>`,
  ],
  "theme-toggle": [
    "ThemeToggle",
    `<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <ThemeToggle theme={result === "dark" ? "dark" : "light"} onThemeChange={(theme) => setResult(theme)} />
      <ThemeToggle theme={result === "dark" ? "dark" : "light"} size={18} onThemeChange={(theme) => setResult(theme)} />
    </div>`,
  ],
  "details-accordion": [
    "DetailsAccordion",
    `<div style={{ display: "grid", gap: "2rem", maxInlineSize: "32rem" }}>
      <DetailsAccordion
        items={[
          { title: "Can I change my plan later?", content: "Yes. Upgrades apply at once, downgrades at the end of the billing period.", defaultOpen: true },
          { title: "Do you offer refunds?", content: "Within 14 days of purchase, no questions asked." },
          { title: "Is there a free tier?", content: "The free tier covers one project and three collaborators." },
        ]}
      />
      <DetailsAccordion
        variant="framed"
        numbered
        items={[
          { title: "Install the package", content: "Add the component with the shadcn CLI." },
          { title: "Import it", content: "Import it from components/ui and render it." },
        ]}
      />
    </div>`,
  ],
  pagination: [
    "Pagination",
    `<div
      onClick={(event) => {
        const link = event.target.closest("a")
        if (!link) return
        event.preventDefault()
        setResult(link.getAttribute("href").replace("#page-", ""))
      }}
    >
      <Pagination page={Number(result || 4)} pageCount={12} href="#page-{page}" siblings={0} iconOnly />
    </div>`,
  ],
  "compare-slider": [
    "CompareSlider",
    `<div style={{ maxInlineSize: "28rem" }}>
      <CompareSlider
        beforeLabel="Before"
        afterLabel="After"
        onPositionChange={(p) => setResult("Divider at " + Math.round(p) + "%")}
        before={<div style={{ blockSize: "100%", background: "linear-gradient(135deg, oklch(0.55 0.02 260), oklch(0.4 0.02 260))" }} />}
        after={<div style={{ blockSize: "100%", background: "linear-gradient(135deg, oklch(0.75 0.15 200), oklch(0.6 0.2 300))" }} />}
      />
    </div>`,
  ],
  slider: [
    "Slider",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem" }}>
      <Slider label="Volume" defaultValue={40} showValue animateValue formatValue={(v) => v + "%"} onValueChange={(v) => setResult("Volume " + v + "%")} />
      <Slider label="Brightness" size="sm" defaultValue={70} />
      <Slider label="Locked" size="lg" defaultValue={30} disabled />
    </div>`,
  ],
  "burger-button": [
    "BurgerButton",
    `<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <BurgerButton open={result === "open"} onOpenChange={(open) => setResult(open ? "open" : "closed")} />
      <BurgerButton variant="arrow" appearance="ghost" />
      <BurgerButton variant="spin" appearance="solid" size="sm" />
      <BurgerButton variant="squeeze" size="lg" popoverTarget="burger-demo-menu" />
      <div id="burger-demo-menu" popover="auto" style={{ padding: "1rem", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem", background: "var(--popover)", color: "var(--popover-foreground)" }}>
        Menu content
      </div>
    </div>`,
  ],
  "scroll-spy": [
    "ScrollSpy",
    `<div style={{ paddingInlineStart: "4.5rem" }}>
      <ScrollSpy
        showAfter={0}
        offset={80}
        onNavigate={(id) => setResult("Jumped to " + id)}
        items={[
          { id: "spy-intro", label: "Intro", icon: <span>①</span> },
          { id: "spy-features", label: "Features", icon: <span>②</span> },
          { id: "spy-pricing", label: "Pricing", icon: <span>③</span> },
        ]}
      />
      {["intro", "features", "pricing"].map((id) => (
        <section key={id} id={"spy-" + id} style={{ minBlockSize: "70vh", paddingBlock: "1rem" }}>
          <h2 style={{ margin: 0, textTransform: "capitalize" }}>{id}</h2>
          <p style={{ color: "var(--muted-foreground)" }}>Scroll the page or pick a section in the rail.</p>
        </section>
      ))}
      <div aria-hidden="true" style={{ blockSize: "60vh" }} />
    </div>`,
  ],
  "fade-scroller": [
    "FadeScroller",
    `<div style={{ display: "grid", gap: "1.5rem", maxInlineSize: "26rem" }}>
      <FadeScroller label="Categories" showArrows>
        <div style={{ display: "flex", gap: "0.5rem", padding: "0.25rem" }}>
          {["Design", "Engineering", "Marketing", "Sales", "Support", "Finance", "Legal", "People", "Operations"].map((c) => (
            <span key={c} style={{ padding: "0.375rem 0.75rem", border: "0.0625rem solid var(--border)", borderRadius: "999rem", whiteSpace: "nowrap", fontSize: "0.875rem" }}>{c}</span>
          ))}
        </div>
      </FadeScroller>
      <FadeScroller orientation="vertical" label="Changelog" style={{ blockSize: "8rem" }}>
        <ul style={{ margin: 0, padding: "0.5rem 1.25rem", display: "grid", gap: "0.5rem" }}>
          {Array.from({ length: 8 }, (_, i) => <li key={i}>Release 1.{8 - i}: fixes and polish</li>)}
        </ul>
      </FadeScroller>
    </div>`,
  ],
  "otp-input": [
    "InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <label htmlFor="otp-demo" style={{ fontSize: "0.875rem" }}>Verification code (try 123456)</label>
      <InputOTP
        id="otp-demo"
        maxLength={6}
        status={result === "Verified" ? "success" : result === "Wrong code" ? "error" : "idle"}
        onComplete={(code) => setResult(code === "123456" ? "Verified" : "Wrong code")}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </div>`,
  ],
  "install-command": [
    "InstallCommand",
    `<div style={{ maxInlineSize: "30rem" }}>
      <InstallCommand packageName="@gooseui/button" onCopy={(command) => setResult("Copied: " + command)} />
    </div>`,
  ],
  gauge: [
    "Gauge",
    `<div style={{ display: "grid", gap: "1.5rem", maxInlineSize: "20rem" }}>
      <Gauge value={Number(result || 72)} label="Battery health" showRange />
      <Gauge variant="bar" value={38} label="Disk usage" formatValue={(v) => Math.round(v) + "%"} />
      <button type="button" onClick={() => setResult((v) => String((Number(v || 72) + 20) % 100))} style={{ cursor: "pointer", justifySelf: "start" }}>Change value</button>
    </div>`,
  ],
  "stat-counter": [
    "StatCounter",
    `<div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", fontSize: "2rem", fontWeight: 700 }}>
      <div><StatCounter value={12480} /><div style={{ fontSize: "0.875rem", fontWeight: 400, color: "var(--muted-foreground)" }}>Downloads</div></div>
      <div><StatCounter value={99.9} decimals={1} suffix="%" duration={1800} /><div style={{ fontSize: "0.875rem", fontWeight: 400, color: "var(--muted-foreground)" }}>Uptime</div></div>
      <div><StatCounter value={4200} prefix="$" formatOptions={{ notation: "compact" }} /><div style={{ fontSize: "0.875rem", fontWeight: 400, color: "var(--muted-foreground)" }}>MRR</div></div>
    </div>`,
  ],
  "floating-label-input": [
    "FloatingLabelInput, FloatingLabelTextarea",
    `<form
      style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem" }}
      onSubmit={(event) => {
        event.preventDefault()
        setResult("Sent from " + new FormData(event.currentTarget).get("email"))
      }}
    >
      <FloatingLabelInput label="Email" name="email" type="email" required hint="We never share it" />
      <FloatingLabelInput label="Company" variant="inset" defaultValue="Goose Inc." />
      <FloatingLabelTextarea label="Message" rows={3} />
      <button type="submit" style={{ cursor: "pointer", justifySelf: "start" }}>Send</button>
    </form>`,
  ],
  select: [
    "Select, SelectGroup, SelectOption",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "18rem" }}>
      <label style={{ display: "grid", gap: "0.375rem", fontSize: "0.875rem" }}>
        Region
        <Select placeholder="Choose a region" onValueChange={(value) => setResult("Region: " + value)}>
          <SelectGroup label="Europe">
            <SelectOption value="fra" description="Frankfurt">eu-central-1</SelectOption>
            <SelectOption value="dub" description="Dublin">eu-west-1</SelectOption>
          </SelectGroup>
          <SelectGroup label="Americas">
            <SelectOption value="iad" description="Virginia">us-east-1</SelectOption>
            <SelectOption value="gru" disabled description="São Paulo">sa-east-1</SelectOption>
          </SelectGroup>
        </Select>
      </label>
      <Select size="sm" defaultValue="weekly" aria-label="Digest frequency">
        <SelectOption value="daily">Daily</SelectOption>
        <SelectOption value="weekly">Weekly</SelectOption>
        <SelectOption value="never">Never</SelectOption>
      </Select>
    </div>`,
  ],
  resizable: [
    "ResizablePanelGroup, ResizablePanel, ResizableHandle",
    `<div style={{ blockSize: "14rem", maxInlineSize: "32rem", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem", overflow: "hidden" }}>
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={30} minSize={20}>
          <div style={{ padding: "1rem" }}>Sidebar</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize sidebar" />
        <ResizablePanel defaultSize={70}>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={60}>
              <div style={{ padding: "1rem" }}>Editor</div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize console" />
            <ResizablePanel defaultSize={40}>
              <div style={{ padding: "1rem" }}>Console</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>`,
  ],
  "video-dialog": [
    "VideoDialog",
    `<div style={{ maxInlineSize: "24rem" }}>
      <VideoDialog
        src="https://gooseui.pro/demo/video-dialog/waves.mp4"
        poster="https://gooseui.pro/demo/video-dialog/waves.webp"
        title="Product tour"
        onOpenChange={(open) => setResult(open ? "Opened" : "Closed")}
      />
    </div>`,
  ],
  "notification-prompt": [
    "NotificationPrompt",
    `<div style={{ display: "grid", gap: "1rem" }}>
      <NotificationPrompt forceShow="default" delay={0} onDismiss={() => setResult("Dismissed")} />
      <NotificationPrompt forceShow="denied" whenDenied="hint" compact delay={0} />
    </div>`,
  ],
  "toc-scrollspy": [
    "TocScrollspy",
    `<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 10rem", gap: "1.5rem", alignItems: "start" }}>
      <article>
        {[
          ["toc-install", "Installation"],
          ["toc-usage", "Usage"],
          ["toc-props", "Props"],
          ["toc-a11y", "Accessibility"],
        ].map(([id, title]) => (
          <section key={id} id={id} style={{ minBlockSize: "60vh", paddingBlock: "0.5rem" }}>
            <h2 style={{ margin: 0 }}>{title}</h2>
            <p style={{ color: "var(--muted-foreground)" }}>Scroll the page or pick a heading on the right.</p>
          </section>
        ))}
        <div aria-hidden="true" style={{ blockSize: "60vh" }} />
      </article>
      <TocScrollspy
        offset={16}
        updateHash={false}
        onNavigate={(id) => setResult("Jumped to " + id)}
        items={[
          { id: "toc-install", title: "Installation" },
          { id: "toc-usage", title: "Usage" },
          { id: "toc-props", title: "Props", level: 3 },
          { id: "toc-a11y", title: "Accessibility" },
        ]}
      />
    </div>`,
  ],
  "responsive-hint": [
    "ResponsiveHint",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start", paddingBlockStart: "5rem" }}>
      <span style={{ display: "inline-flex", gap: "0.375rem", alignItems: "center" }}>
        Annual billing
        <ResponsiveHint title="Save 20%">Billed once a year. Cancel any time and keep access until the period ends.</ResponsiveHint>
      </span>
      <span style={{ display: "inline-flex", gap: "0.375rem", alignItems: "center" }}>
        Always a sheet
        <ResponsiveHint mode="sheet" labels={{ trigger: "About sheets" }}>On touch screens hints open as a bottom sheet.</ResponsiveHint>
      </span>
      <span style={{ display: "inline-flex", gap: "0.375rem", alignItems: "center" }}>
        Tooltip on the right
        <ResponsiveHint mode="tooltip" side="right" align="start" labels={{ trigger: "About placement" }}>Placed with CSS anchor positioning.</ResponsiveHint>
      </span>
    </div>`,
  ],
  "testimonial-rotator": [
    "TestimonialRotator",
    `<TestimonialRotator
      interval={4000}
      items={[
        { quote: "We replaced three widgets with one import and the page got lighter.", author: "Ann Lee", role: "Frontend lead" },
        { quote: "The rotation pauses on hover, so people actually finish reading.", author: "Omar Diaz", role: "Product designer" },
        { quote: "Works without JavaScript: pick an avatar and the quote changes.", author: "Kim Park", role: "Accessibility engineer" },
      ]}
    />`,
  ],
  "add-to-calendar": [
    "AddToCalendar",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", minBlockSize: "16rem", alignContent: "start" }}>
      <AddToCalendar
        event={{ title: "Design review", start: "2027-03-14T15:00:00Z", duration: 45, location: "Room 4" }}
        providers={["google", "apple", "outlook", "office365", "ics"]}
      />
      <AddToCalendar variant="outline" size="sm" align="end" event={{ title: "Launch day", start: "2027-04-01", allDay: true }} />
    </div>`,
  ],
  "option-picker": [
    "OptionPicker",
    `<div style={{ display: "grid", gap: "1.5rem", maxInlineSize: "28rem" }}>
      <OptionPicker
        defaultValue="month"
        onValueChange={(v) => setResult("Billing: " + v)}
        options={[
          { value: "week", label: "Weekly" },
          { value: "month", label: "Monthly" },
          { value: "year", label: "Yearly" },
        ]}
      />
      <OptionPicker
        variant="tiles"
        name="plan"
        defaultValue="pro"
        options={[
          { value: "free", label: "Free", description: "1 project" },
          { value: "pro", label: "Pro", description: "Unlimited" },
          { value: "team", label: "Team", description: "Shared seats", disabled: true },
        ]}
      />
      <OptionPicker
        variant="slider"
        emptyLabel="Pick a size"
        options={["XS", "S", "M", "L", "XL"].map((s) => ({ value: s.toLowerCase(), label: s }))}
      />
      <OptionPicker
        variant="bars"
        defaultValue="2"
        options={[
          { value: "1", label: "Low" },
          { value: "2", label: "Medium" },
          { value: "3", label: "High" },
          { value: "4", label: "Max" },
        ]}
      />
      <OptionPicker
        variant="rows"
        defaultValue="email"
        options={[
          { value: "email", label: "Email", description: "Daily digest" },
          { value: "push", label: "Push", description: "Instant" },
        ]}
      />
    </div>`,
  ],
  timeline: [
    "Timeline, TimelineItem, TimelineMarker, TimelineConnector, TimelineContent, TimelineTitle, TimelineDescription, TimelineTime",
    `<div style={{ display: "grid", gap: "2rem" }}>
      <Timeline activeIndex={2}>
        {[
          ["Order placed", "Mar 3, 09:12", "We got your order."],
          ["Packed", "Mar 3, 16:40", "Your parcel left the warehouse."],
          ["Out for delivery", "Mar 4, 08:05", "The courier is on the way."],
          ["Delivered", "Expected Mar 4", "Leave at the door."],
        ].map(([title, time, text]) => (
          <TimelineItem key={title}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineContent>
              <TimelineTitle>{title}</TimelineTitle>
              <TimelineTime>{time}</TimelineTime>
              <TimelineDescription>{text}</TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
      <Timeline orientation="horizontal" activeIndex={1}>
        {["Plan", "Build", "Ship"].map((step) => (
          <TimelineItem key={step}>
            <TimelineMarker />
            <TimelineConnector variant="dashed" />
            <TimelineContent>
              <TimelineTitle>{step}</TimelineTitle>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>`,
  ],
  "corner-badge": [
    "CornerBadge",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      <div style={{ position: "relative", inlineSize: "12rem", padding: "1.25rem", paddingInlineEnd: "3.5rem", border: "0.0625rem solid var(--border)", borderRadius: "1rem", background: "var(--card)" }}>
        <strong>Pro plan</strong>
        <p style={{ margin: "0.5rem 0 0", color: "var(--muted-foreground)" }}>Badge with concave notches.</p>
        <CornerBadge aria-label="New">★</CornerBadge>
      </div>
      <div style={{ position: "relative", inlineSize: "12rem", padding: "1.25rem", paddingBlockEnd: "3.5rem", border: "0.0625rem solid var(--border)", borderRadius: "1rem", background: "var(--card)" }}>
        <strong>Team</strong>
        <p style={{ margin: "0.5rem 0 0", color: "var(--muted-foreground)" }}>Bottom left, foreground color.</p>
        <CornerBadge corner="bl" color="foreground" size={40} aria-label="Three seats">3</CornerBadge>
      </div>
      <div style={{ position: "relative", inlineSize: "12rem", padding: "1.25rem", paddingInlineEnd: "4rem", borderRadius: "1rem", background: "var(--muted)" }}>
        <strong>Ann Lee</strong>
        <p style={{ margin: "0.5rem 0 0" }}>Photo cut into the card.</p>
        <CornerBadge variant="photo">AL</CornerBadge>
      </div>
      <div style={{ position: "relative", inlineSize: "12rem", padding: "1.25rem", paddingInlineEnd: "4.5rem", borderRadius: "1rem", background: "var(--muted)" }}>
        <strong>Rounded</strong>
        <p style={{ margin: "0.5rem 0 0" }}>A custom size adds one rule.</p>
        <CornerBadge variant="photo" shape="rounded" size={56} gap={6}>OK</CornerBadge>
      </div>
    </div>`,
  ],
  "scroll-to-top": [
    "ScrollToTopProgress",
    `<div>
      <p style={{ marginBlockStart: 0, color: "var(--muted-foreground)" }}>Scroll the page: the button fades in after 40 units and its ring fills with the scroll.</p>
      {["Intro", "Details", "Summary"].map((title) => (
        <section key={title} style={{ minBlockSize: "70vh" }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
        </section>
      ))}
      <ScrollToTopProgress threshold={40} label="Back to top" />
    </div>`,
  ],
  "share-buttons": [
    "ShareButtons",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start", minBlockSize: "18rem", alignContent: "start" }}>
      <ShareButtons url="https://gooseui.pro" title="GooseUI" nativeShare={false} />
      <ShareButtons url="https://gooseui.pro" title="GooseUI" variant="brand" size="sm" showLabels networks={["telegram", "x", "linkedin"]} nativeShare={false} />
      <ShareButtons url="https://gooseui.pro" title="GooseUI" layout="menu" align="start" nativeShare={false} />
    </div>`,
  ],
  "baseline-status": [
    "BaselineStatus, BaselineStatusStatic",
    `<div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <BaselineStatus status="widely" year={2020} />
      <BaselineStatus status="newly" year={2024} size="lg" />
      <BaselineStatusStatic status="limited" size="sm" />
      <BaselineStatus status="newly" year={2024} browserCheck={{ css: ["display", "grid"], label: "CSS grid" }} />
    </div>`,
  ],
  "avatar-group": [
    "AvatarGroup, Avatar",
    `<div style={{ display: "grid", gap: "1.25rem", justifyItems: "start" }}>
      <AvatarGroup max={4} onOverflowClick={() => setResult("Show all members")}>
        <Avatar name="Ann Lee" status="online" />
        <Avatar name="Omar Diaz" />
        <Avatar name="Kim Park" status="away" />
        <Avatar name="Liu Yang" />
        <Avatar name="Sara Novak" />
        <Avatar name="Tom Berg" />
      </AvatarGroup>
      <AvatarGroup size="lg" spacing="tight" onAvatarClick={({ name }) => setResult("Open " + name)}>
        <Avatar name="Ann Lee" />
        <Avatar name="Omar Diaz" status="busy" />
        <Avatar />
      </AvatarGroup>
    </div>`,
  ],
  "promo-banner": [
    "PromoBanner",
    `<div style={{ minBlockSize: "26rem" }}>
      <p style={{ marginBlockStart: 0, color: "var(--muted-foreground)" }}>The banner is pinned to the bottom right corner. Close it with the button.</p>
      <PromoBanner
        title="Spring sale"
        headline="All templates for one price"
        price={49}
        originalPrice={99}
        showPattern
        marqueeText="Lifetime updates • Commercial license • 30-day refund"
        onClose={() => setResult("Banner closed")}
      />
    </div>`,
  ],
  "signature-pad": [
    "SignaturePad",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "28rem" }}>
      <SignaturePad onChange={({ strokeCount }) => setResult("Strokes: " + strokeCount)} />
      <SignaturePad disabled showGuide={false} labels={{ placeholder: "Signing is closed" }} style={{ blockSize: "6rem" }} />
    </div>`,
  ],
  "scratch-card": [
    "ScratchCard",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <ScratchCard style={{ inlineSize: "16rem" }} onReveal={() => setResult("Revealed")}>
        <div style={{ display: "grid", placeItems: "center", blockSize: "9rem", padding: "1rem", textAlign: "center" }}>
          <strong style={{ fontSize: "1.5rem" }}>−20%</strong>
          <span>Code SPRING20</span>
        </div>
      </ScratchCard>
      <ScratchCard finish="gold" shimmer={false} style={{ inlineSize: "16rem" }}>
        <div style={{ display: "grid", placeItems: "center", blockSize: "9rem" }}>Free shipping</div>
      </ScratchCard>
    </div>`,
  ],
  toast: [
    "Toaster, toast",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", minBlockSize: "14rem", alignContent: "start" }}>
      <Toaster position="bottom-right" />
      <button type="button" style={{ cursor: "pointer", padding: "0.5rem 0.75rem", border: "0.0625rem solid var(--border)", borderRadius: "0.375rem", background: "var(--background)", color: "var(--foreground)" }} onClick={() => toast.success("Saved", { description: "Your changes are live.", action: { label: "Undo", onClick: () => setResult("Undone") } })}>
        Save
      </button>
      <button type="button" style={{ cursor: "pointer", padding: "0.5rem 0.75rem", border: "0.0625rem solid var(--border)", borderRadius: "0.375rem", background: "var(--background)", color: "var(--foreground)" }} onClick={() => toast.error("Upload failed", { duration: Infinity })}>
        Fail
      </button>
    </div>`,
  ],
  "device-frame": [
    "DeviceFrame",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
      <DeviceFrame finish="titanium" float={false} style={{ inlineSize: "11rem" }}>
        <div style={{ display: "grid", placeItems: "center", blockSize: "100%", background: "linear-gradient(160deg, var(--primary), var(--background))", color: "var(--foreground)", fontWeight: 600 }}>GooseUI</div>
      </DeviceFrame>
      <DeviceFrame model="foldable" folded={false} finish="silver" float={false} style={{ inlineSize: "15rem" }}>
        <div style={{ display: "grid", placeItems: "center", blockSize: "100%", background: "var(--muted)", color: "var(--foreground)" }}>Inner screen</div>
      </DeviceFrame>
    </div>`,
  ],
  "morphing-dialog": [
    "MorphingDialog, MorphingDialogTrigger, MorphingDialogContainer, MorphingDialogContent, MorphingDialogTitle, MorphingDialogSubtitle, MorphingDialogDescription, MorphingDialogClose",
    `<MorphingDialog>
      <MorphingDialogTrigger style={{ inlineSize: "16rem", padding: "1rem", border: "0.0625rem solid var(--border)", borderRadius: "0.75rem", background: "var(--card)" }}>
        <strong>Weekly report</strong>
        <p style={{ margin: "0.25rem 0 0", color: "var(--muted-foreground)" }}>Open the card to read it.</p>
      </MorphingDialogTrigger>
      <MorphingDialogContainer>
        <MorphingDialogContent>
          <MorphingDialogTitle>Weekly report</MorphingDialogTitle>
          <MorphingDialogSubtitle>Week 12</MorphingDialogSubtitle>
          <MorphingDialogDescription>Signups grew by 8%. The card grows into this dialog with a view transition.</MorphingDialogDescription>
          <MorphingDialogClose />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>`,
  ],
  searchbar: [
    "Searchbar",
    `<div style={{ maxInlineSize: "22rem", minBlockSize: "16rem" }}>
      <label htmlFor="city-search" style={{ display: "block", marginBlockEnd: "0.375rem", fontSize: "0.875rem", fontWeight: 500 }}>City</label>
      <Searchbar
        id="city-search"
        placeholder="Type two letters"
        debounce={50}
        fetcher={(query) => Promise.resolve(["Berlin", "Bern", "Bergen", "Belgrade", "Lisbon"].filter((c) => c.toLowerCase().includes(query.toLowerCase())))}
        onSelect={(city) => setResult("Picked " + city)}
      />
    </div>`,
  ],
  "tag-input": [
    "TagInput",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "24rem", minBlockSize: "14rem", alignContent: "start" }}>
      <TagInput
        aria-label="Topics"
        defaultValue={["css", "react"]}
        suggestions={["css", "react", "next", "a11y", "design"]}
        placeholder="Add a topic"
        onValueChange={(tags) => setResult("Tags: " + tags.join(", "))}
      />
      <TagInput aria-label="Locked" defaultValue={["draft"]} disabled />
    </div>`,
  ],
  "rotary-dial": [
    "RotaryDial",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "center" }}>
      <RotaryDial
        size={200}
        items={["XS", "S", "M", "L", "XL", "XXL"]}
        defaultValue={2}
        labels={{ label: "Size" }}
        onValueChange={(i) => setResult("Size index " + i)}
      />
      <RotaryDial
        size={180}
        items={Array.from({ length: 12 }, (_, i) => String(i + 1))}
        outerItems={["N", "E", "S", "W"]}
        labels={{ label: "Hour" }}
      />
    </div>`,
  ],
  "video-synced-steps": [
    "VideoSyncedSteps",
    `<VideoSyncedSteps
      src="https://gooseui.pro/demo/video-synced-steps/travel.mp4"
      poster="https://gooseui.pro/demo/video-synced-steps/travel.webp"
      steps={[
        { title: "Pick a city", description: "Search or tap the map.", start: 0 },
        { title: "Choose dates", description: "Drag across the calendar.", start: 3 },
        { title: "Book a stay", description: "Confirm in one tap.", start: 6 },
      ]}
      onStepChange={(i) => setResult("Step " + (i + 1))}
    />`,
  ],
  "radar-chart": [
    "RadarChart",
    `<RadarChart
      style={{ maxInlineSize: "24rem" }}
      title="Skills"
      axes={[
        { key: "speed", label: "Speed" },
        { key: "power", label: "Power" },
        { key: "range", label: "Range" },
        { key: "control", label: "Control" },
        { key: "stamina", label: "Stamina" },
      ]}
      series={[
        { name: "Alpha", values: { speed: 80, power: 60, range: 70, control: 90, stamina: 50 } },
        { name: "Beta", values: { speed: 55, power: 85, range: 40, control: 65, stamina: 80 } },
      ]}
      max={100}
    />`,
  ],
  "quantity-slider": [
    "QuantitySlider",
    `<div style={{ display: "grid", gap: "2rem", maxInlineSize: "26rem" }}>
      <QuantitySlider
        defaultValue={4}
        min={1}
        max={20}
        unitPrice={12.5}
        onValueChange={(v) => setResult("Quantity " + v)}
      />
      <QuantitySlider
        defaultValue={1500}
        min={250}
        max={5000}
        step={250}
        units={[{ id: "g", label: "g", factor: 1 }, { id: "kg", label: "kg", factor: 1000, step: 0.25 }]}
        unitPrice={0.004}
        labels={{ quantity: "Coffee" }}
      />
    </div>`,
  ],
  "activity-heatmap": [
    "ActivityHeatmap",
    `<ActivityHeatmap
      style={{ maxInlineSize: "44rem" }}
      to="2026-06-30"
      data={Array.from({ length: 365 }, (_, i) => {
        const d = new Date(Date.UTC(2025, 6, 1) + i * 86400000)
        return { date: d.toISOString().slice(0, 10), count: (i * 7 + (i % 5) * 3) % 11 > 6 ? (i * 13) % 9 : 0 }
      })}
      onCellClick={(day) => setResult(day.date + ": " + day.count)}
    />`,
  ],
  calendar: [
    "Calendar",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "start" }}>
      <Calendar defaultMonth="2026-03" defaultValue="2026-03-12" onValueChange={(v) => setResult("Picked " + v)} />
      <Calendar mode="range" defaultMonth="2026-03" defaultValue={{ from: "2026-03-09", to: "2026-03-13" }} weekStartsOn={1} disabledDates={["2026-03-20"]} />
    </div>`,
  ],
  menubar: [
    "Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarLabel, MenubarSeparator, MenubarShortcut",
    `<div style={{ minBlockSize: "18rem" }}>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onClick={() => setResult("New tab")}>New tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
            <MenubarItem>New window <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
            <MenubarItem disabled>Share</MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Close all</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>Show toolbar</MenubarCheckboxItem>
            <MenubarCheckboxItem>Show status bar</MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarLabel inset>Zoom</MenubarLabel>
            <MenubarRadioGroup>
              <MenubarRadioItem checked>100%</MenubarRadioItem>
              <MenubarRadioItem>125%</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>`,
  ],
  "context-menu": [
    "ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuShortcut, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent",
    `<ContextMenu>
      <ContextMenuTrigger style={{ display: "grid", placeItems: "center", inlineSize: "min(20rem, 100%)", blockSize: "10rem", border: "0.125rem dashed var(--border)", borderRadius: "0.75rem", fontSize: "0.875rem" }}>
        Right-click or long-press here
      </ContextMenuTrigger>
      <ContextMenuContent style={{ minInlineSize: "13rem" }}>
        <ContextMenuItem onSelect={() => setResult("Back")}>Back <ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuItem disabled>Forward</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Save page</ContextMenuItem>
            <ContextMenuItem>Developer tools</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem defaultChecked>Show bookmarks</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel inset>People</ContextMenuLabel>
        <ContextMenuRadioGroup defaultValue="ann">
          <ContextMenuRadioItem value="ann">Ann</ContextMenuRadioItem>
          <ContextMenuRadioItem value="bo">Bo</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>`,
  ],
  "image-viewer": [
    "ImageViewer, ImageViewerDialog",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "36rem" }}>
      <ImageViewer
        src="https://gooseui.pro/demo/image-viewer/city-aerial.webp"
        alt="City from above"
        style={{ blockSize: "18rem" }}
      />
      <ImageViewerDialog
        src="https://gooseui.pro/demo/image-viewer/starry-mountains.webp"
        alt="Mountains under a starry sky"
        onOpenChange={(open) => setResult(open ? "Dialog open" : "Dialog closed")}
      >
        <button type="button" style={{ justifySelf: "start", padding: "0.5rem 0.875rem", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem", background: "var(--background)", color: "inherit", font: "inherit", cursor: "pointer" }}>Open full screen</button>
      </ImageViewerDialog>
    </div>`,
  ],
  chart: [
    "Chart",
    `<div style={{ display: "grid", gap: "2rem", maxInlineSize: "40rem" }}>
      <Chart
        type="area"
        title="Visitors"
        categories={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
        series={[
          { name: "Desktop", values: [186, 305, 237, 73, 209, 214] },
          { name: "Mobile", values: [80, 200, 120, 190, 130, 140] },
        ]}
      />
      <Chart
        type="bar"
        title="Profit"
        categories={["Q1", "Q2", "Q3", "Q4"]}
        series={[{ name: "Profit", values: [12, -4, 18, 9] }]}
        formatValue={(v) => v + "k"}
        showLegend={false}
      />
    </div>`,
  ],
  combobox: [
    "Combobox, ComboboxOption",
    `<div style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem", minBlockSize: "18rem", alignContent: "start" }}>
      <Combobox
        inputProps={{ "aria-label": "Framework" }}
        placeholder="Pick a framework"
        options={[
          { value: "next", label: "Next.js", description: "React framework" },
          { value: "remix", label: "Remix" },
          { value: "astro", label: "Astro" },
          { value: "nuxt", label: "Nuxt", disabled: true },
        ]}
        onValueChange={(v) => setResult("Framework " + v)}
      />
      <Combobox multiple defaultValue={["css", "a11y"]} inputProps={{ "aria-label": "Topics" }} placeholder="Add topics" allowCustomValue>
        <ComboboxOption value="css">CSS</ComboboxOption>
        <ComboboxOption value="a11y">Accessibility</ComboboxOption>
        <ComboboxOption value="perf">Performance</ComboboxOption>
      </Combobox>
    </div>`,
  ],
  "cookie-consent": [
    "CookieConsent",
    `<div style={{ position: "relative", minBlockSize: "26rem", overflow: "hidden", border: "0.0625rem dashed var(--border)", borderRadius: "0.75rem" }}>
      <CookieConsent
        storageKey="css-preview-cookies"
        variant="card"
        position="absolute"
        categories={[
          { id: "necessary", label: "Necessary", description: "Login and security.", required: true },
          { id: "analytics", label: "Analytics", description: "Anonymous usage numbers.", defaultEnabled: true },
          { id: "marketing", label: "Marketing" },
        ]}
        onAccept={(v) => setResult("Saved " + v.status + ", analytics " + v.categories.analytics)}
        onDecline={(v) => setResult("Saved " + v.status)}
      />
    </div>`,
  ],
  "step-wizard": [
    "StepWizard, StepWizardStep",
    `<form style={{ maxInlineSize: "28rem" }} onSubmit={(e) => { e.preventDefault(); setResult("Sent for " + new FormData(e.currentTarget).get("email")) }}>
      <StepWizard transition="slide">
        <StepWizardStep title="Your email" description="We send the receipt there.">
          <input name="email" type="email" required aria-label="Email" placeholder="you@example.com" style={{ inlineSize: "100%", boxSizing: "border-box", padding: "0.5rem 0.75rem", border: "0.0625rem solid var(--input)", borderRadius: "0.375rem", background: "transparent", color: "inherit", font: "inherit" }} />
        </StepWizardStep>
        <StepWizardStep title="Plan" description="You can change it later.">
          <label style={{ display: "flex", gap: "0.5rem", cursor: "pointer" }}><input type="radio" name="plan" value="free" defaultChecked style={{ cursor: "pointer" }} /> Free</label>
          <label style={{ display: "flex", gap: "0.5rem", cursor: "pointer" }}><input type="radio" name="plan" value="pro" style={{ cursor: "pointer" }} /> Pro</label>
        </StepWizardStep>
        <StepWizardStep title="Confirm" description="Press Finish to create the account." />
      </StepWizard>
    </form>`,
  ],
  dropzone: [
    "Dropzone",
    `<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "start" }}>
      <div style={{ flex: "1 1 18rem", maxInlineSize: "26rem" }}>
        <Dropzone
          aria-label="Attachments"
          maxSize={1024 * 1024}
          maxFiles={3}
          defaultValue={[new File(["GooseUI release notes"], "release-notes.txt", { type: "text/plain" })]}
          onValueChange={(files) => setResult(files.length + " file(s): " + files.map((f) => f.name).join(", "))}
        />
      </div>
      <Dropzone variant="slot" accept="image/*" aria-label="Avatar" />
    </div>`,
  ],
  sidebar: [
    "SidebarProvider, Sidebar, SidebarTrigger, SidebarInset, SidebarHeader, SidebarFooter, SidebarContent, SidebarSeparator, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuSub, SidebarBadge",
    `<SidebarProvider id="demo-sidebar" style={{ blockSize: "22rem", border: "0.0625rem solid var(--border)", borderRadius: "0.75rem", overflow: "hidden" }}>
      <Sidebar collapsible="icon">
        <SidebarHeader><strong style={{ paddingInline: "0.5rem", fontSize: "0.875rem" }}>Arkelmo</strong></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /></svg>}>Home</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => setResult("Inbox")} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5 5h14l3 7v7H2v-7z" /></svg>}>Inbox</SidebarMenuButton>
                  <SidebarBadge>12</SidebarBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>}>Projects</SidebarMenuButton>
                  <SidebarMenuSub>
                    <li><SidebarMenuButton href="#design">Design</SidebarMenuButton></li>
                    <li><SidebarMenuButton href="#launch">Launch</SidebarMenuButton></li>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter><span style={{ paddingInline: "0.5rem", fontSize: "0.75rem" }}>v2.4</span></SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem", borderBlockEnd: "0.0625rem solid var(--border)" }}>
          <SidebarTrigger sidebarId="demo-sidebar" />
          <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>Dashboard</span>
        </header>
        <p style={{ margin: 0, padding: "1rem", fontSize: "0.875rem" }}>The header button folds the sidebar to an icon rail, or opens it as a panel on narrow screens.</p>
      </SidebarInset>
    </SidebarProvider>`,
  ],
  "phone-input": [
    "PhoneInput",
    `<div style={{ display: "grid", gap: "0.375rem", maxInlineSize: "20rem", minBlockSize: "22rem", alignContent: "start" }}>
      <label htmlFor="css-phone" style={{ fontSize: "0.875rem", fontWeight: 500 }}>Phone</label>
      <PhoneInput
        id="css-phone"
        defaultCountry="DE"
        preferredCountries={["DE", "US", "GB"]}
        onValueChange={(value, meta) => setResult(value + (meta.isValid ? " valid" : " incomplete"))}
      />
    </div>`,
  ],
  "prompt-input": [
    "PromptInput",
    `<div style={{ maxInlineSize: "34rem" }}>
      <PromptInput
        aria-label="Message"
        placeholder="Ask anything"
        maxLength={200}
        onSubmit={(message) => setResult("Sent: " + message.text + " (" + message.files.length + " files)")}
      />
    </div>`,
  ],
  "video-hover-preview": [
    "VideoHoverPreview",
    `<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: "1rem", maxInlineSize: "40rem" }}>
      <VideoHoverPreview
        src="https://gooseui.pro/demo/video-hover-preview/desk.mp4"
        poster="https://gooseui.pro/demo/video-hover-preview/desk.webp"
        name="Studio tour"
        role="2 min"
        quote="Hover to preview, click to watch."
        controls="custom"
        onModeChange={(mode) => setResult("Mode " + mode)}
      />
      <VideoHoverPreview
        src="https://gooseui.pro/demo/video-hover-preview/city-night.mp4"
        poster="https://gooseui.pro/demo/video-hover-preview/city-night.webp"
        name="City at night"
        aspect="4/5"
      />
    </div>`,
  ],
  carousel: [
    "Carousel, CarouselItem, CarouselPrevious, CarouselNext, CarouselDots, CarouselThumbnails, CarouselCounter",
    `<div style={{ maxInlineSize: "32rem" }}>
      <Carousel loop aria-label="Landscapes">
        {["boat", "clouds", "firs", "hills"].map((name) => (
          <CarouselItem key={name}>
            <img src={"https://gooseui.pro/demo/carousel/" + name + ".webp"} alt={name} style={{ display: "block", inlineSize: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: "0.75rem" }} />
          </CarouselItem>
        ))}
        <CarouselPrevious />
        <CarouselNext />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <CarouselDots variant="line" />
          <CarouselCounter />
        </div>
        <CarouselThumbnails images={["boat", "clouds", "firs", "hills"].map((name) => ({ src: "https://gooseui.pro/demo/carousel/" + name + ".webp", thumbnail: "https://gooseui.pro/demo/carousel/" + name + "-thumb.webp" }))} />
      </Carousel>
    </div>`,
  ],
  "github-star-dialog": [
    "GitHubStarDialog",
    `<GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      initialStars={1248}
      goal={1500}
      onOpenChange={(open) => setResult(open ? "Dialog open" : "Dialog closed")}
      trigger={<button type="button" style={{ padding: "0.5rem 0.875rem", border: "0.0625rem solid var(--border)", borderRadius: "0.5rem", background: "var(--background)", color: "inherit", font: "inherit", cursor: "pointer" }}>Support the project</button>}
    />`,
  ],
  "booking-calendar": [
    "BookingCalendar",
    `<BookingCalendar
      style={{ maxInlineSize: "40rem" }}
      defaultDate="2026-03-10"
      note="Times in Europe/Berlin"
      slots={{
        "2026-03-10": ["09:00", "10:30", "13:00", "15:30"],
        "2026-03-12": ["11:00", "14:00"],
        "2026-03-17": ["09:30", "12:00", "16:00"],
        "2026-03-19": ["10:00"],
        "2026-04-02": ["09:00", "11:30"],
      }}
      onDateChange={(d) => setResult("Day " + d)}
      onBook={(d, t) => new Promise((resolve) => setTimeout(() => { setResult("Booked " + d + " " + t); resolve() }, 300))}
    />`,
  ],
  "gantt-chart": [
    "GanttChart",
    `<div>
      <GanttChart
        start={360}
        end={1320}
        tickStep={60}
        now={735}
        locale="en-GB"
        minTimelineWidth={560}
        labelWidth={180}
        shaded={[[360, 480], [1200, 1320]]}
        groups={[{ id: "build", label: "Build" }, { id: "release", label: "Release" }]}
        defaultCollapsed={["release"]}
        items={[
          { id: "sync", label: "Sync data", planned: [400, 470], actual: [405, 480], status: "done" },
          { id: "lint", label: "Lint", group: "build", planned: [480, 540], actual: [485, 530], status: "done" },
          { id: "tests", label: "Tests", group: "build", planned: [540, 720], actual: [545, 760], status: "running" },
          { id: "bundle", label: "Bundle", group: "build", planned: [720, 840], status: "planned" },
          { id: "stage", label: "Staging", group: "release", planned: [840, 960], actual: [900, 990], status: "delayed" },
          { id: "prod", label: "Production", group: "release", planned: [1020, 1140], actual: [1030, 1060], status: "failed" },
        ]}
      />
    </div>`,
  ],
  "story-player": [
    "StoryPlayer",
    `<StoryPlayer
      author="Goose Travel"
      meta="2h"
      autoplay={false}
      transition="slide"
      duration={4000}
      onChange={(i) => setResult("Slide " + (i + 1))}
      slides={[
        { src: "https://gooseui.pro/demo/story-player/dawn-clouds.webp", title: "Morning above the clouds", subtitle: "We left the hut at five." },
        { src: "https://gooseui.pro/demo/story-player/valley.webp", title: "Into the valley", duration: 1500 },
        { src: "https://gooseui.pro/demo/story-player/peaks.webp", title: "The last ridge", subtitle: "Worth every step." },
      ]}
    />`,
  ],
  "theme-customizer": [
    "ThemeCustomizerPill, ThemeCustomizerBar, ThemeCustomizerSidebar, ThemeCustomizerDock, ThemeCustomizerCorner, ThemeCustomizerToolbar",
    `<div
      onClick={() => setTimeout(() => setResult("Color " + (document.documentElement.dataset.themeColor ?? "green")))}
      style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "end", paddingBlockStart: "4rem" }}
    >
      <ThemeCustomizerPill inline />
      <ThemeCustomizerBar />
      <ThemeCustomizerToolbar inline />
      <ThemeCustomizerDock inline />
      <ThemeCustomizerSidebar inline />
      <ThemeCustomizerCorner inline />
    </div>`,
  ],
  "data-table": [
    "DataTable",
    `<DataTable
      caption="Invoices"
      getRowId={(row) => row.id}
      selectable
      searchable
      striped
      pageSize={4}
      pageSizeOptions={[4, 8]}
      onSelectionChange={(ids) => setResult("Selected " + ids.length)}
      onSortingChange={(s) => setResult(s ? "Sorted " + s.columnId + " " + s.direction : "Unsorted")}
      onPageChange={(p) => setResult("Page " + (p + 1))}
      toolbar={<span data-selection-only="" style={{ fontSize: "0.875rem" }}><span data-selected-count="">0</span> selected</span>}
      columns={[
        { id: "id", header: "Invoice", accessor: (r) => r.id, sortable: true },
        { id: "client", header: "Client", accessor: (r) => r.client, sortable: true },
        { id: "status", header: "Status", accessor: (r) => r.status },
        { id: "due", header: "Due", accessor: (r) => r.due, sortable: true },
        { id: "amount", header: "Amount", accessor: (r) => r.amount, numeric: true, sortable: true, cell: (_, v) => "$" + Number(v).toFixed(2) },
      ]}
      data={[
        { id: "INV-001", client: "Arkelmo Studio", status: "Paid", due: "2026-03-02", amount: 1250 },
        { id: "INV-002", client: "Arkelmo Cloud", status: "Pending", due: "2026-03-09", amount: 480.5 },
        { id: "INV-003", client: "Arkelmo Maps", status: "Overdue", due: "2026-02-20", amount: 3120 },
        { id: "INV-004", client: "Arkelmo Pay", status: "Paid", due: "2026-03-15", amount: 760 },
        { id: "INV-005", client: "Arkelmo Care", status: "Pending", due: "2026-03-21", amount: 95 },
        { id: "INV-006", client: "Arkelmo Labs", status: "Paid", due: "2026-03-28", amount: 2040 },
      ]}
    />`,
  ],
  "search-panel": [
    "SearchPanel, SearchPanelResults, SearchPanelCommands",
    `<div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <SearchPanel placeholder="Search components" debounce={0}>
        <SearchPanelResults
          defaultResults={[{ label: "Recent", items: [{ id: "r1", title: "date picker", query: "date picker" }] }]}
          results={[
            { id: "button", title: "Button", description: "Actions and links", category: "Form" },
            { id: "badge", title: "Badge", description: "Small status label", category: "Display" },
            { id: "breadcrumb", title: "Breadcrumb", description: "Where you are", category: "Navigation" },
          ]}
          onSelect={(r) => setResult("Picked " + r.title)}
        />
      </SearchPanel>
      <SearchPanel variant="command" placeholder="Type a command or search" triggerLabel="Search docs…" hotkey={false}>
        <SearchPanelCommands
          results={[{ id: "dialog", title: "Dialog", category: "Overlays" }]}
          onSelect={(r) => setResult("Opened " + r.title)}
          commands={[
            { id: "theme", title: "Toggle theme", shortcut: "T", action: () => setResult("Ran toggle theme") },
            { id: "copy", title: "Copy page link", action: () => setResult("Ran copy link") },
          ]}
        />
      </SearchPanel>
    </div>`,
  ],
}

// Preview frame height in the docs (rem) when the default 17rem is not enough.
export const heights = {
  "filter-builder": 24,
  "value-diff": 24,
  repeater: 22,
"contact-popover": 32,
"cart-popover": 32,
"announcement-bar": 18,
"status-headline": 30,
"attention-list": 24,
"stat-card": 26,
sparkline: 26,
alert: 22,
"search-panel": 30,
"data-table": 30,
"theme-customizer": 34,
"story-player": 40,
"gantt-chart": 22,
"booking-calendar": 26,
"github-star-dialog": 12,
carousel: 30,
"video-hover-preview": 30,
"prompt-input": 18,
"phone-input": 24,
sidebar: 26,
dropzone: 26,
"step-wizard": 24,
"cookie-consent": 28,
combobox: 22,
chart: 30,
"image-viewer": 26,
menubar: 20,
  "context-menu": 28,
"quantity-slider": 22,
  "activity-heatmap": 14,
  calendar: 22,
"video-synced-steps": 26,
  "radar-chart": 26,
"morphing-dialog": 16,
  searchbar: 20,
  "tag-input": 18,
  "rotary-dial": 16,
"signature-pad": 22,
  "scratch-card": 14,
  toast: 18,
  "device-frame": 30,
"baseline-status": 14,
  "avatar-group": 14,
  "promo-banner": 30,
"corner-badge": 22,
  "scroll-to-top": 20,
  "share-buttons": 22,
"add-to-calendar": 22,
  "option-picker": 40,
  timeline: 30,
"toc-scrollspy": 20,
  "responsive-hint": 18,
  "testimonial-rotator": 22,
"video-dialog": 16,
  "notification-prompt": 20,
select: 16,
  resizable: 18,
gauge: 22,
  "floating-label-input": 24,
"scroll-spy": 22,
  "fade-scroller": 18,
"details-accordion": 30,
"language-switcher": 16,
"animated-timer": 14,
  "stacking-cards": 22,
"hover-scroll-screenshot": 20,
  "scroll-progress": 14,
  "paint-roller-loader": 14,
dialog: 16,
  sheet: 16,
  popover: 18,
  "alert-dialog": 16,
  drawer: 16,
"dropdown-menu": 16,}

// An optional third entry adds imports of other drafts used only by the example,
// written as "Name@folder/file", e.g. "Button@button/button".
export function usage(slug) {
  const [names, body, extra = ""] = examples[slug]
  const state = body.includes("setResult(")
  let imports = state ? 'import { useState } from "react"\n' : ""
  for (const entry of extra.split(/\s+/).filter(Boolean)) {
    const [name, path] = entry.split("@")
    const from = path.startsWith("npm:") ? path.slice(4) : `@/components/ui/${path}`
    imports += `import { ${name.replaceAll(",", ", ")} } from "${from}"\n`
  }
  const example = state
    ? `  const [result, setResult] = useState("")
  return (
    <div>
      ${body.replaceAll("\n", "\n  ")}
      <p role="status">{result}</p>
    </div>
  )`
    : `  return (
    ${body}
  )`
  return `"use client"

${imports}import { ${names} } from "@/components/ui/${slug}/${slug}"

export function Example() {
${example}
}`
}
