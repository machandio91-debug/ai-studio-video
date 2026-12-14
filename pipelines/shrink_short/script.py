# Short: What If Earth Shrank 1% Every Day? Teaser for the long video
# "What If Earth Shrank Every Day and Couldn't Stop?" (16 Dec). Original script.
# Facts as in pipelines/shrink_long: radius x0.99/day, same density -> gravity ~R, sea-level pressure ~R^2.
# Day 10: R=0.904 (10% lighter). Day ~16: Moon leaves (rough Hill-radius estimate).
# Day 31: P=0.99^62=0.54 atm (~5 km altitude). Day 55: P=0.33 atm (Everest summit).
# Day 139: P=0.061 atm (Armstrong limit 0.0618 atm, water boils at 37 C).
# Day 815: R=0.99^815*6371 km = 1.76 km (3.5 km wide); escape speed 11.19 km/s*R = 3.1 m/s.
SCENES = [
 ('hook', 'DAY 1', "Your planet shrinks one percent every single day."),
 ('day10', 'DAY 10', "Day ten. You weigh ten percent less, and jump higher."),
 ('moon', 'DAY 16', "Day sixteen. Earth's grip fails, and the Moon drifts away."),
 ('day31', 'DAY 31', "Day thirty one. Every beach has mountain air, five kilometres up."),
 ('everest', 'DAY 55', "Day fifty five. The air everywhere is as thin as Everest's summit."),
 ('armstrong', 'DAY 139', "Day one thirty nine. Without a suit, the water in your mouth boils."),
 ('twist', 'DAY 815', "Day eight fifteen. Earth is three and a half kilometres wide. You jump, and never come down."),
 ('end', 'YOUR PICK', "Would you leave with the Moon, or stay for the last jump? Comment A or B."),
]
