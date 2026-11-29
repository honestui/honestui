export type FieldKey = "company" | "email" | "contact" | "plan" | "seats" | "country" | "since";

export interface Field {
  key: FieldKey;
  label: string;
  type: "text" | "email" | "integer" | "date";
  required?: boolean;
  aliases: string[];
}

/** What a customer record holds. The mapper and the review both read this. */
export const FIELDS: Field[] = [
  {
    key: "company",
    label: "Company",
    type: "text",
    required: true,
    aliases: ["Account", "Account name", "Organization", "Organisation", "Customer", "Business"],
  },
  {
    key: "email",
    label: "Email",
    type: "email",
    required: true,
    aliases: ["E-mail", "Email address", "Contact email", "Work email"],
  },
  {
    key: "contact",
    label: "Contact",
    type: "text",
    aliases: ["Contact name", "Full name", "Name", "Primary contact"],
  },
  { key: "plan", label: "Plan", type: "text", aliases: ["Subscription", "Tier", "Package"] },
  { key: "seats", label: "Seats", type: "integer", aliases: ["Licenses", "Licences", "Users", "Quantity"] },
  { key: "country", label: "Country", type: "text", aliases: ["Location", "Region", "Country code"] },
  {
    key: "since",
    label: "Customer since",
    type: "date",
    aliases: ["Signed on", "Start date", "Since", "Created", "Join date"],
  },
];

export const FIELD = Object.fromEntries(FIELDS.map((field) => [field.key, field])) as Record<FieldKey, Field>;

export const PLANS = ["Starter", "Team", "Enterprise"];

/** Every way a file may write a country, and the one way it is saved. */
export const COUNTRIES: Record<string, string[]> = {
  Australia: ["AU", "AUS"],
  Austria: ["AT", "AUT"],
  Belgium: ["BE", "BEL"],
  Brazil: ["BR", "BRA", "Brasil"],
  Canada: ["CA", "CAN"],
  Denmark: ["DK", "DNK"],
  Finland: ["FI", "FIN"],
  France: ["FR", "FRA"],
  Germany: ["DE", "DEU", "Deutschland"],
  Iceland: ["IS", "ISL"],
  India: ["IN", "IND"],
  Ireland: ["IE", "IRL"],
  Italy: ["IT", "ITA", "Italia"],
  Japan: ["JP", "JPN"],
  Mexico: ["MX", "MEX"],
  Netherlands: ["NL", "NLD", "The Netherlands", "Holland"],
  "New Zealand": ["NZ", "NZL"],
  Norway: ["NO", "NOR"],
  Poland: ["PL", "POL"],
  Portugal: ["PT", "PRT"],
  Singapore: ["SG", "SGP"],
  "South Africa": ["ZA", "ZAF"],
  Spain: ["ES", "ESP", "España"],
  Sweden: ["SE", "SWE"],
  Switzerland: ["CH", "CHE"],
  "United Kingdom": ["UK", "GB", "GBR", "Great Britain", "England"],
  "United States": ["US", "USA", "United States of America", "America"],
};

export type Customer = Record<FieldKey, string>;

const customer = (
  company: string,
  email: string,
  contact: string,
  plan: string,
  seats: string,
  country: string,
  since: string,
): Customer => ({ company, email, contact, plan, seats, country, since });

/** Customers that are already saved. An imported row with the same email updates one of these. */
export const EXISTING: Customer[] = [
  customer("Alder & Finch", "noor@alderfinch.example", "Noor Haddad", "Team", "18", "United Kingdom", "2024-03-11"),
  customer("Brightwater Labs", "jonas@brightwater.example", "Jonas Weber", "Starter", "6", "Germany", "2025-01-20"),
  customer("Cobalt Freight", "imani@cobaltfreight.example", "Imani Okafor", "Enterprise", "240", "United States", "2022-09-05"),
  customer("Dunmore Dairy", "sean@dunmoredairy.example", "Sean Byrne", "Team", "24", "Ireland", "2023-06-30"),
  customer("Estrela Textiles", "beatriz@estrela.example", "Beatriz Lopes", "Team", "32", "Portugal", "2024-08-14"),
  customer("Glasshouse Media", "tove@glasshouse.example", "Tove Lind", "Team", "45", "Sweden", "2023-11-02"),
  customer("Kestrel Robotics", "dev@kestrel.example", "Dev Anand", "Enterprise", "310", "India", "2021-04-19"),
  customer("Moss Street Bakery", "ella@mossstreet.example", "Ella Frame", "Starter", "4", "Canada", "2025-02-07"),
  customer("Northlight Studio", "kaia@northlight.example", "Kaia Moen", "Team", "14", "Norway", "2024-05-23"),
];

export const CUSTOMER_COUNT = 1204;

export const SAMPLE_NAME = "customers-october.csv";

/** A file as another tool might export it: its own column names, its own spellings, a few mistakes. */
export const SAMPLE = `Account,Contact name,E-mail,Subscription,Licenses,Country,Signed on,Notes,CRM ID
Alder & Finch,Noor Haddad,noor@alderfinch.example,Enterprise,40,UK,11/03/2024,"Upgraded in October, see contract",A-1041
Arbour Health,Lena Fischer,lena@arbourhealth.example,Team,36,DE,14/10/2026,,A-1042
Basalt Systems,Mateo Silva,mateo@basalt.example,Enterprise,180,BR,02/10/2026,,A-1043
Brightwater Labs,Jonas Weber,jonas@brightwater.example,Team,15,Germany,20/01/2025,,A-1044
Calder Outdoor,Ruth Ames,ruth@calderoutdoor.example,Starter,8,UK,05/10/2026,,A-1045
Cobalt Freight,Imani Okafor,imani@cobaltfreight.example,Enterprise,"1,250",US,05/09/2022,"Global rollout, 1,250 seats",A-1046
Corvid Press,Hugo Laurent,hugo@corvidpress.example,Enterprize,64,FR,09/10/2026,,A-1047
Dovetail Joinery,Anneke Smit,anneke@dovetail.example,Starter,5,NL,12/10/2026,,A-1048
Dunmore Dairy,Sean Byrne,sean@dunmoredairy.example,Team,24,IE,30/06/2023,,A-1049
Elmwood Schools,Grace Tan,grace@elmwood.example,Enterprise,420,SG,01/10/2026,,A-1050
Estrela Textiles,Beatriz Lopes,beatriz@estrela.example,Team,48,PT,14/08/2024,,A-1051
Farrow Legal,Owen Price,owen@farrowlegal.example,Team,22,United Kingdom,16/10/2026,,A-1052
Fennel Kitchens,Priya Shah,"priya@fennelkitchens,example",Team,18,India,19/10/2026,,A-1053
Fjord Maritime,Nils Berg,nils@fjordmaritime.example,Enterprise,96,NO,06/10/2026,,A-1054
Glasshouse Media,Tove Lind,tove@glasshouse.example,Team,52,SE,02/11/2023,,A-1055
Granite Peak Insurance,Dana Whitlock,dana@granitepeak.example,Enterprize,210,US,07/10/2026,,A-1056
Harrow Analytics,Yuki Mori,yuki@harrow.example,Team,twelve,JP,21/10/2026,Asked for 12 to start,A-1057
Heron Bay Hotels,Carla Reyes,carla@heronbay.example,Team,60,MX,13/10/2026,,A-1058
Indigo Courier,Samir Patel,samir@indigocourier.example,Starter,9,IN,22/10/2026,,A-1059
Juniper Optics,Marta Nowak,marta@juniperoptics.example,Team,27,PL,08/10/2026,,A-1060
Kestrel Robotics,Dev Anand,dev@kestrel.example,Enterprise,355,IN,19/04/2021,,A-1061
Kiln & Clay,Freya Holm,freya@kilnclay.example,Starter,3,DK,15/10/2026,,A-1062
Larkspur Finance,Elliot Grant,elliot@larkspur.example,Enterprise,140,UK,31/09/2026,Signed end of September,A-1063
Lumen Energy,Aino Virta,aino@lumenenergy.example,Enterprise,175,FI,05/10/2026,,A-1064
Maple & Main,Chloe Roy,chloe@maplemain.example,Starter,7,CA,20/10/2026,,A-1065
Meridian Transit,Paolo Conti,paolo@meridiantransit.example,Enterprise,260,IT,12/10/2026,,A-1066
Moss Street Bakery,Ella Frame,ella@mossstreet.example,Starter,6,CA,07/02/2025,,A-1067
Nimbus Weather,Ida Larsen,ida@nimbusweather.example,Team,31,DK,23/10/2026,,A-1068
Northlight Studio,Kaia Moen,kaia@northlight.example,Team,14,NO,23/05/2024,,A-1069
Oakline Furniture,Ben Carver,ben@oakline.example,Team,20,US,26/10/2026,,A-1070
Orchid Biotech,Mei Chen,mei@orchidbio.example,Enterprize,88,SG,14/10/2026,,A-1071
Palisade Security,Aaron Cole,aaron@palisade.example,Enterprise,320,US,02/10/2026,,A-1072
Pebble Games,Jun Sato,jun@pebblegames.example,Team,42,JP,09/10/2026,,A-1073
Quill Publishing,Esme Walker,esme@quill.example,Starter,10,UK,27/10/2026,,A-1074
Redwood Logistics,Tom Alvarez,,Team,55,US,16/10/2026,Email to follow,A-1075
Rowan Pharmacy,Aoife Kelly,aoife@rowanpharmacy.example,Team,28,Ireland,19/10/2026,,A-1076
Saffron Travel,Leila Amin,leila@saffrontravel.example,Starter,12,ZA,22/10/2026,,A-1077
Skerry Seafood,Magnus Dahl,magnus@skerry.example,Team,16,IS,06/10/2026,,A-1078
Slate Architects,Nadia Rossi,nadia@slatearch.example,Team,34,CH,28/10/2026,,A-1079
Solstice Solar,Ravi Menon,ravi@solsticesolar.example,Enterprise,130,AU,08/10/2026,,A-1080
Spruce Dental,Holly Baker,holly@sprucedental.example,Starter,6,CA,29/10/2026,,A-1081
Tamarind Foods,Arjun Rao,arjun@tamarind.example,Team,38,IN,15/10/2026,,A-1082
Tidewater Marine,Kate Doyle,kate@tidewater.example,Enterprise,115,NZ,13/10/2026,,A-1083
Umber Coffee,Sofia Marin,sofia@umbercoffee.example,Starter,11,ES,30/10/2026,,A-1084
Vesper Audio,Felix Braun,felix@vesperaudio.example,Team,25,AT,21/10/2026,,A-1085
Willow Pediatrics,Joan Ellis,joan@willowpeds.example,Team,44,US,20/10/2026,,A-1086
Yarrow Beauty,Camille Petit,camille@yarrow.example,Team,19,BE,26/10/2026,,A-1087
Arbour Health Berlin,Lena Fischer,lena@arbourhealth.example,Team,12,DE,27/10/2026,Second site,A-1088
`;

export const TEMPLATE = `${FIELDS.map((field) => field.label).join(",")}
Harbour Tea,hello@harbourtea.example,Robin Vale,Team,12,United Kingdom,2026-10-14
`;

export const MAX_ROWS = 2000;
export const MAX_SIZE = 5 * 1024 * 1024;

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;
}
