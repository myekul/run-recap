function generateRunViableILs() {
    let HTMLContent = ''
    if (runRecapCategory.name != 'Other') {
        HTMLContent += `
        <div class='container'>
            <table class='shadow'>
                <tr>
                    <td colspan=4 class='dim' style='position:relative'>
                        <div class='grow' style='position:absolute;font-size:150%;right:10px;top:5px' onclick="openRunViableRules()">${fontAwesome('book')}</div>
                    </td>`
        categoryLevels.forEach(level => {
            HTMLContent += `<td class='${level.info.id}' style='width:36px'>${getImage(level.info.id)}</td>`
        })
        HTMLContent += `
        </tr>
        <tr>
            <td colspan=4></td>`
        categoryLevels.forEach(level => {
            HTMLContent += `<th class='cuphead'>${secondsToHMS(level.runs[0].score)}</th>`
        })
        players.slice(0, 100).forEach((player, index) => {
            HTMLContent += `<tr class='${getRowColor(index)}'>`
            HTMLContent += bigPlayerDisplay(player)
            categoryLevels.forEach((level, levelIndex) => {
                const IL = player.ILs[levelIndex]
                if (IL) {
                    const debug = IL.debug ? '*' : ''
                    HTMLContent += `<td class='clickable'>${getAnchor(IL.url)}${getTrophy(1)}${debug}<a></td>`
                } else {
                    HTMLContent += `<td></td>`
                }
            })
        })
        HTMLContent += `</table></div>`
    } else {
        HTMLContent += emptyPageText('Category not supported!')
    }
    document.getElementById('content').innerHTML = HTMLContent
}
function openRunViableRules() {
    const parries = {
        "1.1+": '0011001110010011111',
        "Legacy": '0001000000000000101',
        "NMG": '0001001100010011111',
        "DLC L/S": '101101',
        "DLC C/S": '000101',
        "DLC+Base L/S": '0001001110110110010011101',
        "DLC+Base L/S DLC First": '0001010001001110010011101',
        "DLC+Base C/S": '0001010001001110010001101'
    }
    const nukes = {
        "1.1+": '00000',
        "Legacy": '01000',
        "NMG": '01010',
        "DLC L/S": '0',
        "DLC C/S": '0',
        "DLC+Base L/S": '000000',
        "DLC+Base L/S DLC First": '000000',
        "DLC+Base C/S": '000000'
    }
    let HTMLContent = `
    <div class='container' style='gap:30px;margin-left:20px'>
        <table>`
    let planeCount = 0
    categoryLevels.forEach((level, index) => {
        const parry = parries[runRecapCategory.tabName].charAt(index) == '1'
        const nuke = nukes[runRecapCategory.tabName].charAt(planeCount) != '0'
        if (level.info.plane) planeCount++
        HTMLContent += `
        <tr>
            <td class='container ${level.info.id}'>${getImage(level.info.id, 21)}</td>
            <td class='${level.info.id}' style='font-size:90%;width:35px'>${secondsToHMS(level.runs[0].score)}</td>
            <td><img src='images/parry.png' class='container' style='height:21px;${parry ? '' : `filter:grayscale(100%) brightness(0.5)`}'></td>
            ${level.info.plane ? `<td><img src='images/nuke.png' class='container' style='height:21px;${nuke ? '' : `filter:grayscale(100%) brightness(0.5) contrast(0.7)`}'></td>` : ''}
        </tr>`
    })
    HTMLContent += `
        </table>
        <div>
            <div class='container'>${generateBoardTitle()}</div>
            <table style='font-size:80%;margin:10px 0'>`
    categoryLevels.forEach(level => {
        const rules = runViableRules[runRecapCategory.tabName]?.[level.info.id]
        if (rules) {
            HTMLContent += `
                <tr>
                    <td class='${level.info.id}'>${getImage(level.info.id)}</td>
                    <td style='text-align:left;margin-left:8px'>${rules.map(rule => {
                const indented = rule.startsWith('>')
                const text = indented ? rule.slice(1) : rule
                return `<div${indented ? ` style='margin-left:15px'` : ''}>-${text}</div>`
            }).join('')}</td>
                </tr>`
        }
    })
    HTMLContent +=
        `</table>
        </div>
    </div>`
    openModal(HTMLContent, 'RUN VIABLE IL RULES')
}
// if (['DLC', 'DLC+Base'].includes(runRecapCategory.tabName) && !runRecapCategory.extraPlayers) {
//     if (player.extra?.percentage >= 90) {
//         HTMLContent += `<td>${cupheadShot(determineShot1(player), 20, true)}</td>`
//         HTMLContent += `<td>${cupheadShot('spread', 20, true)}</td>`
//     } else {
//         HTMLContent += `<td></td><td></td>`
//     }
// }
// function determineShot1(player, categoryName) {
//     const category = categoryName ? categoryName : runRecapCategory.name
//     if (allCategories[category + ' L/S'].extraPlayers?.includes(player.name)) {
//         return 'lobber'
//     } else if (allCategories[category + ' C/S'].extraPlayers?.includes(player.name)) {
//         return 'charge'
//     }
// }
function runViableInfo() {
    const runViableStyle = 'class="myekulColor font2" style="font-size:120%;margin-top:10px"'
    let HTMLContent = `
    <div ${runViableStyle}>What is a "Run Viable" IL?</div>
    <div class='textBlock'>
        In a top-level context,
        there are a handful of time-saving strategies which are extremely difficult to pull off consistently.
        Often times, these strats are risky or RNG reliant, and failing them will result in a considerable time loss.
        <br><br>
        For this reason, we've curated this collection of ILs achieved with run viable strats.
    </div>
    <div ${runViableStyle}>What are the nonviable strats?</div>
    <div class='textBlock'>
        ${generateBoardTitle('1.1+')}
        ${bossImage('ribbyandcroaks', 'Phase 1 Triples')}
        ${bossImage('baronessvonbonbon', 'Up+down EXs at 1 HP')}
        ${bossImage('beppitheclown', 'Two-cycle Beppi Skip')}
        ${bossImage('drkahlsrobot', "TAS EX")}
        ${bossImage('drkahlsrobot', "Heart Clip")}
        ${bossImage('captainbrineybeard', 'Jistuma EX on first flame')}
        ${bossImage('phantomexpress', '2 EXs on Phase 1')}
        ${bossImage('thedevil', "Spider's Kiss")}
        ${generateBoardTitle('NMG')}
        ${bossImage('goopylegrande', 'Doubles (besides quad)')}
        ${bossImage('drkahlsrobot', "TAS EX")}
        ${bossImage('drkahlsrobot', "Heart Clip")}
        ${bossImage('wernerwerman', 'Doubles (besides quad)')}
        ${generateBoardTitle('DLC C/S')}
        ${bossImage('thehowlingaces', 'First laser guess')}
        ${bossImage('chefsaltbaker', 'Willy-nilly Chargimate')}
        ${bossImage('chefsaltbaker', '3+3 Shaker')}
        ${generateBoardTitle('DLC+Base C/S')}
        ${bossImage('phantomexpress', 'Phase 2 one-cycle')}
    </div>`
    openModal(HTMLContent, 'RUN VIABLE INFO')
}
function bossImage(boss, text) {
    return `
    <div class='container ${boss}' style='border-radius:5px;justify-content:left;gap:8px;width:300px;margin:5px;margin-left:15px;padding-left:5px'>
        <img src='https://myekul.com/shared-assets/cuphead/images/${boss}.png' style='height:36px'>
        <div>${text}</div>
    </div>`
}