import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Drawn from Hon. Prince Mutai's public Facebook posts (facebook.com/mutaikp).
// Dates marked "approx" were inferred from post order — confirm and edit in the admin.
const engagements = [
  { title: "Presidential Tour: H.E. President William Ruto in Kapsoit", date: "2026-09-11", location: "Torit Primary School & Kapsoit town", ward: "Kapsoit", category: "Leadership", imageUrl: "/images/ruto-handshake.jpg", summary: "Joined H.E. Dr. William Samoei Ruto at Torit Primary School and in Kapsoit town as the Presidential Tour came to Kericho. Development, unity and the future of our communities remain at the heart of our leadership agenda. Kericho is ready. The people are ready. The future is ours." },
  { title: "Prince Mutai Ainamoi Tournament — Edition 1 ball handover", date: "2026-11-20", location: "Kapsoit", ward: "Kapsoit", category: "Sports", summary: "Elites FC Kapsoit received their ball ahead of the first edition of the Prince Mutai Ainamoi Tournament." }, // approx
  { title: "Jeshi Reborn Music Launch & Empowerment", date: "2026-10-10", location: "Kipchimchim Grounds", ward: "Kipchimchim", category: "Youth & Talent", summary: "A music launch and empowerment event for young creatives. Talent deserves opportunity — let's keep empowering the next generation." }, // approx
  { title: "Fundraiser for music instruments — Great Kipchimchim High School", date: "2026-09-19", location: "Great Kipchimchim High School", ward: "Kipchimchim", category: "Education", summary: "Supported the school's drive to buy music instruments. True education goes beyond the classroom — it nurtures talent, creativity and character." }, // approx
  { title: "Community fundraisers in Kapsoit and Kipchebor wards", date: "2026-09-19", location: "Kirukto Village & Matobo", ward: "Kapsoit", category: "Community Welfare", summary: "Helped the Kirukto Self Help Group raise funds for a community tent, and stood with the family of Emily Chesang at Matobo, Kipchebor Ward." }, // approx
  { title: "Launch of Kokwatai Self Help Group", date: "2026-08-08", location: "Ainamoi Primary School", ward: "Ainamoi", category: "Empowerment", summary: "Community groups are a powerful vehicle for empowering our people, strengthening livelihoods and creating opportunity through collective effort." },
  { title: "Bundiek (Bloggers) Kericho County Empowerment Forum", date: "2026-07-18", location: "Moi Gardens, Kericho", category: "Youth & Talent", summary: "Empowering digital creators, fostering innovation and strengthening the voices that shape our communities." }, // approx
  { title: "Ainamoi Sub-County Secondary Schools Games", date: "2026-07-04", location: "Ainamoi Sub-County", category: "Sports", summary: "Congratulated champions Kapsoit Secondary (football & volleyball boys), Kericho Day Secondary (football girls) and Toror Girls (volleyball girls)." }, // approx
  { title: "Prayer Day — Poiywek Secondary School", date: "2026-07-02", location: "Poiywek Secondary School", category: "Education", summary: "Wished the Class of 2026 candidates God's guidance, wisdom and success as they prepare for their examinations." }, // approx
  { title: "Father's Day with the Maso community", date: "2026-06-21", location: "Maso", category: "Community Welfare", summary: "Maso Catholic Church service, a meet-and-greet with volleyball fans at Maso Centre, and a fundraiser for Gideon Kemboi as he joins university." },
  { title: "Boda Boda empowerment across Ainamoi", date: "2026-06-13", location: "Kipchimchim, Kapkugerwet & Kipchebor wards", category: "Empowerment", summary: "Empowerment support for boda boda operators across three wards of Ainamoi Constituency." }, // approx
  { title: "ICT Hub opening & book harvest — Toror Primary", date: "2026-06-06", location: "Toror Primary School", ward: "Kipchimchim", category: "Education", summary: "Joined the opening of the school's ICT Hub and book harvesting event, and donated footballs and volleyballs for co-curricular activities." }, // approx
  { title: "Visit to Kapkwen community hydro project", date: "2026-05-30", location: "Kapkwen", ward: "Kipchimchim", category: "Innovation", summary: "Met Keter, a young electrical engineer powering homes with clean, renewable hydro energy — with a dream to scale up to over 100 homes." }, // approx
  { title: "Medical and welfare fundraisers", date: "2026-05-23", location: "Sumeiyon, Kipchimchim & Kerego", ward: "Kipchimchim", category: "Community Welfare", summary: "Fundraisers in memory of the late Charles Mutai, empowerment support for Chepchirchir who is differently abled, and medical support for Tom Mali Mali." }, // approx
  { title: "Meet & greet with football fans", date: "2026-05-09", location: "Manyoror Grounds", ward: "Kapsaos", category: "Sports", summary: "Supporting grassroots football is investing in tomorrow's stars. Talent development remains key to unlocking opportunity for our youth." }, // approx
  { title: "Inua Hustler Empowerment Programme", date: "2026-04-25", location: "Kimugu Primary School, Brooke", category: "Empowerment", summary: "Empowering mama mboga, youth and boda boda operators to grow their businesses and livelihoods." }, // approx
  { title: "SOMoms self-help group & a visit to a matriarch", date: "2026-04-25", location: "Kiburet", category: "Community Welfare", summary: "Joined the SOMoms self-help group and visited 92-year-old Martha Tabutany Sinei in Reresik — a living pot of wisdom." }, // approx
  { title: "Pst Joel Kimeto — 50 years of music", date: "2026-04-04", location: "Kiprugut Chumo Stadium", category: "Culture", summary: "Celebrated the golden jubilee of a legend whose music has stood the test of time." },
  { title: "67-seater bus handover — Kericho Township TVC", date: "2026-03-27", location: "Kericho Township Technical & Vocational College", category: "Education", summary: "A big boost to skills development. Made a submission on partnering with international technical institutions and growing cottage industries for Kericho's economy." }, // approx
  { title: "Thanksgiving at Kipchimchim Special Needs School", date: "2026-03-14", location: "Kipchimchim Special Needs School", ward: "Kipchimchim", category: "Community Welfare", summary: "A thanksgiving and compassion ceremony led by the Catholic Women Association of Kipchimchim Catholic Parish." }, // approx
  { title: "Kipchimchim FC vs Bodaa FC — hosted friendly", date: "2026-03-22", location: "Kipchimchim Grounds", ward: "Kipchimchim", category: "Sports", summary: "A thrilling grassroots friendly hosted by Hon. Prince Mutai. Congratulations to Team Bodaa on the win." },
  { title: "Kenya International Investment Conference (KIICO) 2026", date: "2026-03-10", imageUrl: "/images/leaders/kiico-2.jpg", location: "Radisson Blu, Upper Hill, Nairobi", category: "Economy", summary: "Showcasing bankable projects and unlocking investment and partnership opportunities for growth." }, // approx
  { title: "UDA Party Aspirants Forum at State House", date: "2026-02-04", location: "State House, Nairobi", category: "Leadership", imageUrl: "/images/leaders/statehouse-5.jpg", summary: "The inaugural United Democratic Alliance (UDA) Party Aspirants Forum, held under the leadership of Party Leader H.E. President William Ruto, reaffirmed the party's commitment to agenda-based governance that serves all Kenyans." },
  { title: "Kericho Caucus fundraiser for Prof. Paul Chepkwony", date: "2026-05-15", location: "Weston Hotel, Nairobi", category: "Leadership", imageUrl: "/images/leaders/caucus-4.jpg", summary: "Joined the Kericho Caucus leadership and the Nairobi business community in a fundraiser towards the medical bills of former Kericho Governor Prof. Paul Chepkwony." },
  { title: "Fundraiser for Emmanuel Biegon's Master's studies", date: "2026-02-10", location: "Telanet, Kapsoit", ward: "Kapsoit", category: "Education", summary: "Supported the family of Rev. Charles & Mrs Betty Mutai as their son heads to Flinders University, Australia." }, // approx
];

async function main() {
  if ((await prisma.engagement.count()) === 0) {
    await prisma.engagement.createMany({
      data: engagements.map((e) => ({ ...e, date: new Date(e.date) })),
    });
  }
  if ((await prisma.poll.count()) === 0) {
    await prisma.poll.create({
      data: {
        question: "What should be Ainamoi's top priority?",
        active: true,
        options: {
          create: [
            "Youth jobs & empowerment",
            "Education & bursaries",
            "Roads & water",
            "Tea & dairy farmers",
            "Health services",
          ].map((label, i) => ({ label, order: i + 1 })),
        },
      },
    });
  }
  console.log("Seeded.");
}

main().finally(() => prisma.$disconnect());
