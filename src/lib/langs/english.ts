import { z } from 'zod';
import { mapRegions } from '../Riot/types';
import { MatchStatus } from '../Riot/utilities';
import template from './_template';

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

type ClashMapInflection<$Keys extends readonly string[]> = {
    [K in $Keys[number]]: string;
};

export default template.parse({
    genericError: 'There was an error, please try again later',
    workerError: 'There was an error, while generating image: %1',
    noPermission: 'You do not have permission to do that',
    assets: {
        error: 'There was an error while loading assets: %1',
        challenges: 'Challenge'
    },
    riotApi: {
        error: 'There was an error while communicating with Riot API: (%1) %2'
    },
    lang: {
        notFound: 'Account not found',
        alreadyConnected: 'This account is already connected with some discord account',
        success: 'Account **%1#%2** with level **%3** was successfully connected'
    },
    langs: {
        notFound: "You don't have any connected account",
        accounts: '## Your connected accounts are:\n\n%1',
        unlink: {
            placeholder: 'Select account to unlink',
            notFound: 'This account is no longer connected',
            success: 'Account **%1#%2** was successfully unlinked'
        }
    },
    account: {
        choice: "We've found multiple accounts, select one of them:",
        me: {
            notFound: "You don't have any connected account",
            error: 'There was an error, please try again later',
            success: 'Here are informations about your account:'
        },
        name: {
            notFound: 'Account %1#%2 was not found on server %3',
            error: 'There was an error, please try again later',
            success: 'Here are informations about account %1#%2 (%3):'
        },
        mention: {
            notFound: 'User %1 does not have any connected account',
            error: 'There was an error, please try again later',
            success: 'Here are informations about account %1#%2 (%3):'
        }
    },
    league: {
        error: 'We were unable to get your ranked data'
    },
    rank: {
        queues: {
            RANKED_SOLO_5x5: 'Solo/Duo',
            RANKED_FLEX_SR: 'Flex'
        },
        generatingImage: 'Generating rank image...',
        sentToChannel: 'Sent to channel',
        tiers: {
            IRON: 'Iron',
            BRONZE: 'Bronze',
            SILVER: 'Silver',
            GOLD: 'Gold',
            PLATINUM: 'Platinum',
            EMERALD: 'Emerald',
            DIAMOND: 'Diamond',
            MASTER: 'Master',
            GRANDMASTER: 'Grandmaster',
            CHALLENGER: 'Challenger'
        },
        wins: 'Wins',
        losses: 'Losses'
    },
    match: {
        empty: 'No match found. Try to adjust filters, or try again later',
        loading: 'Loading matches... %1/%2',
        uploading: 'Uploading...',
        results: {
            [MatchStatus.Win]: 'Win',
            [MatchStatus.Loss]: 'Lose',
            [MatchStatus.Remake]: 'Remake'
        },
        buttonInfoText: 'Showing %1-%2 last matches',
        place: 'Place',
        team: 'Team',
        sentToChannel: 'Sent to channel',
        report: 'Report'
    },
    report: {
        selectPlaceholder: 'Select a match to generate report',
        generatingImage: 'Generating match report card...',
        sentToChannel: 'Sent to channel'
    },
    clash: {
        title: 'Upcoming Clash Tournaments',
        day: 'Day',
        cup: 'cup',
        registration: 'Registration',
        start: 'Start',
        successMessage: "Here's the team id: `%1`",
        generatingImage: 'Generating team image...',
        sentToChannel: 'Sent to channel',
        canceled: 'Canceled',
        noTeam: "This player isn't in any team",
        positions: {
            TOP: 'Top',
            JUNGLE: 'Jungle',
            MIDDLE: 'Mid',
            BOTTOM: 'ADC',
            UTILITY: 'Support',
            FILL: 'Fill',
            UNSELECTED: 'Unselected'
        },
        mapInflection: {
            ...(Object.fromEntries(
                mapRegions.map((region) => [region, `${capitalize(region)} %1`])
            ) as ClashMapInflection<typeof mapRegions>),
            bandle_city: 'Bandle City %1',
            mount_targon: 'Mount Targon %1',
            aram2022: 'ARAM %1',
            worlds2024: 'Worlds %1',
            msi2024: 'MSI %1'
        },
        noCups: 'No upcoming Clash tournaments were found.'
    },
    regions: {
        EUN1: 'EUNE',
        EUW1: 'EUW',
        NA1: 'NA',
        KR: 'KR',
        BR1: 'BR',
        LA1: 'LAN',
        LA2: 'LAS',
        OC1: 'OCE',
        RU: 'RU',
        TR1: 'TR',
        JP1: 'JP',
        SG2: 'SEA',
        TW2: 'TW',
        VN2: 'VN',
        ME1: 'ME'
    },
    queues: {
        0: 'Custom',
        72: '1v1 Snowdown Showdown',
        73: '2v2 Snowdown Showdown',
        75: '6v6 Hexakill',
        76: 'Ultra Rapid Fire',
        78: 'One For All: Mirror Mode',
        83: 'Co-op vs AI Ultra Rapid Fire',
        310: 'Nemesis Draft',
        313: 'Black Market Brawlers',
        317: 'Definitely Not Dominion',
        325: 'All Random',
        400: 'Draft',
        420: 'Solo/Duo',
        430: 'Blind Pick',
        440: 'Flex',
        450: 'ARAM',
        480: 'Swiftplay',
        490: 'Quickplay',
        600: 'Blood Hunt Assassin',
        610: 'Dark Star: Singularity',
        700: 'Clash',
        720: 'Aram Clash',
        740: 'ARURF Clash',
        870: 'Coop vs AI Intro',
        880: 'Coop vs AI Beginner',
        890: 'Coop vs AI Intermediate',
        900: 'ARURF',
        910: 'Ascension',
        920: 'Legend of the Poro King',
        940: 'Nexus Siege',
        950: 'Doom Bots Voting',
        960: 'Doom Bots Standard',
        980: 'Star Guardian Invasion: Normal',
        990: 'Star Guardian Invasion: Onslaught',
        1000: 'PROJECT: Hunters',
        1010: 'Snow ARURF',
        1020: 'One for All',
        1030: 'Odyssey Extraction: Intro',
        1040: 'Odyssey Extraction: Cadet',
        1050: 'Odyssey Extraction: Crewmember',
        1060: 'Odyssey Extraction: Captain',
        1070: 'Odyssey Extraction: Onslaught',
        1300: 'Nexus Blitz',
        1400: 'Ultimate Spellbook',
        1700: 'Arena',
        1710: 'Arena (4v4v4v4)',
        1750: 'Arena (3v3v3v3v3v3)',
        1810: 'Swarm',
        1820: 'Swarm',
        1830: 'Swarm',
        1840: 'Swarm',
        1900: 'Pick URF',
        2000: 'Tutorial 1',
        2010: 'Tutorial 2',
        2020: 'Tutorial 3',
        2300: 'Brawl',
        2400: 'ARAM: Mayhem'
    },
    mapRegions: {
        bilgewater: 'Bilgewater',
        demacia: 'Demacia',
        freljord: 'Freljord',
        ionia: 'Ionia',
        noxus: 'Noxus',
        piltover: 'Piltover',
        shadowIsles: 'Shadow Isles',
        shurima: 'Shurima',
        targon: 'Targon',
        zaun: 'Zaun',
        bandle_city: 'Bandle City',
        mount_targon: 'Mount Targon',
        void: 'Void'
    },
    unranked: 'Unranked',
    help: {
        title: 'Help for command %1',
        description: 'Description',
        exampleUsage: 'Example usage',
        extendedDescription: 'Extended description',
        parameters: 'Parameters',
        subcommands: 'Subcommands',
        select: 'Select command for help'
    },
    mastery: {
        select: 'Select champion to display mastery',
        points: 'Points',
        level: 'Level',
        next: 'Next level',
        prev: 'Previous level',
        lastPlayed: 'Last played',
        atTime: 'at',
        sentToChannel: 'Sent to channel'
    },
    spectator: {
        not_in_game: 'Account %1#%2 is not in any game',
        reload: 'Reload',
        generatingImage: 'Generating spectator image...',
        sentToChannel: 'Sent to channel',
        noMatchSummary: 'This game mode does not support match summary.'
    },
    summoner: {
        generatingImage: 'Generating summoner image...',
        sentToChannel: 'Sent to channel'
    },
    graph: {
        noRank: 'This player does not have any rank in this queue',
        generatingImage: 'Generating graph image...',
        sentToChannel: 'Sent to channel'
    },
    settings: {
        invalid_command: 'Invalid settings command. Please try again.',
        unknown_queue: 'Unknown Queue',
        invalid_queue: 'Invalid queue specified. Please select a valid queue.',
        language: {
            set: 'Language set to %1',
            reset: 'Language reset to default'
        },
        defaults: {
            current: 'Current defaults for %1: ```json\n%2\n```',
            updated: 'Updated defaults for %1. %2',
            reset: 'Defaults for %1 decided to take a vacation. Reset complete.'
        }
    },
    reportTags: {
        earlyKiller: 'Early Killer',
        firstBlood: 'First Blood',
        damageMonster: 'Damage Monster',
        killLeader: 'Dominator',
        bountyHunter: 'Bounty Hunter',
        assassin: 'Silent Assassin',
        unkillable: 'Unkillable',
        ironWall: 'Iron Wall',
        teamAnchor: 'Team Anchor',
        masterAssistant: 'Guardian Angel',
        clutchPerformer: 'Clutch Performer',
        visionMaster: 'Visionmaster',
        wardSweeper: 'Blackout',
        controlWarden: 'Control Warden',
        csMachine: 'CS Machine',
        goldTycoon: 'Gold Tycoon',
        dragonSlayer: 'Dragon Slayer'
    },
    reportTagDescriptions: {
        earlyKiller: 'Secured a kill before 5:00 in-game time',
        firstBlood: 'Secured the first champion kill of the match **(unique)**',
        damageMonster:
            'Highest damage dealt to champions & at least 30% of team total damage **(unique)**',
        killLeader: 'Highest kills in the match (at least 8 kills) **(unique)**',
        bountyHunter: 'Achieved a multikill of 3 or more (Triple, Quadra, or Pentakill)',
        assassin: 'At least 10 kills with 2 or fewer deaths',
        unkillable: '0 deaths in a match lasting at least 15 minutes',
        ironWall:
            'Highest damage taken (at least 20,000) with 4 or fewer deaths **(unique)**',
        teamAnchor:
            'Kill participation (KP) of at least 70% with at least 5 team kills **(team unique)**',
        masterAssistant:
            'Highest assists in the match (at least 15 assists) **(unique)**',
        clutchPerformer: 'KDA ratio of at least 8.0 in a winning match',
        visionMaster: 'Highest vision score in the match (at least 60) **(unique)**',
        wardSweeper: 'Destroyed at least 8 enemy wards',
        controlWarden: 'Placed at least 5 Control Wards',
        csMachine: 'Averaged at least 8.5 CS per minute',
        goldTycoon: 'Most gold earned in the match (at least 15,000 gold) **(unique)**',
        dragonSlayer: 'Secured at least 3 dragon kills'
    },
    tagsCommand: {
        title: 'Performance Badges (Tags)',
        description:
            'List of all available match performance badges and their requirements:'
    },
    live: {
        title: 'Live Stream Overlay for %1',
        description: 'Copy this URL into an OBS Browser Source:',
        obsTip: 'Transparency and auto-refresh are enabled automatically. You can fine-tune themes, modes, and recent games in the web configurator.',
        openOverlay: 'Open Live Overlay',
        customizeOverlay: 'Customize in Web Configurator'
    }
} satisfies z.infer<typeof template>);
