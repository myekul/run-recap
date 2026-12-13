async function prepareLocalData() {
    const [scenes, rrcData, commBestData, altData, runViableData, runViableRulesData, vanillaData] = await Promise.all([
        fetch('resources/scenes.json').then(r => r.json()),
        fetch('resources/rrcData.json').then(r => r.json()),
        fetch('resources/commBest.json').then(r => r.json()),
        fetch('resources/alt.json').then(r => r.json()),
        fetch('resources/runViable.json').then(r => r.json()),
        fetch('resources/runViableRules.json').then(r => r.json()),
        fetch('resources/vanilla.json').then(r => r.json())
    ])
    alt = altData
    runViable = runViableData
    runViableRules = runViableRulesData
    vanilla = vanillaData
    commBest = commBestData
    runViable['DLC+Base L/S DLC First'] = { ...runViable['DLC L/S'], ...runViable['DLC+Base L/S DLC First'] }
    runViable['DLC+Base C/S'] = { ...runViable['DLC C/S'], ...runViable['DLC+Base C/S'] }
    copyRunViable('1.1+', 'NMG', 'hildaberg')
    copyRunViable('1.1+', 'NMG', 'grimmatchstick')
    copyRunViable('1.1+', 'NMG', 'rumorhoneybottoms')
    copyRunViable('1.1+', 'NMG', 'captainbrineybeard')
    copyRunViable('1.1+', 'DLC+Base L/S DLC First', 'hildaberg')
    copyRunViable('1.1+', 'DLC+Base C/S', 'hildaberg')
    copyRunViable('NMG', 'DLC+Base L/S', 'therootpack')
    copyRunViable('NMG', 'DLC+Base L/S', 'ribbyandcroaks')
    copyRunViable('NMG', 'DLC+Base L/S', 'goopylegrande')
    copyRunViable('NMG', 'DLC+Base L/S', 'hildaberg')
    copyRunViable('NMG', 'DLC+Base L/S', 'cagneycarnation')
    copyRunViable('NMG', 'DLC+Base L/S DLC First', 'cagneycarnation')
    copyRunViable('NMG', 'DLC+Base L/S', 'baronessvonbonbon')
    copyRunViable('NMG', 'DLC+Base L/S DLC First', 'baronessvonbonbon')
    copyRunViable('DLC+Base L/S', 'DLC+Base L/S DLC First', 'wallywarbles')
    copyRunViable('DLC+Base L/S', 'DLC+Base L/S DLC First', 'djimmithegreat')
    copyRunViable('DLC L/S', 'DLC+Base L/S', 'glumstonethegiant')
    copyRunViable('DLC L/S', 'DLC+Base L/S', 'mortimerfreeze')
    copyRunViable('DLC L/S', 'DLC+Base L/S', 'thehowlingaces')
    copyRunViable('DLC L/S', 'DLC+Base L/S', 'moonshinemob')
    copyRunViable('DLC L/S', 'DLC+Base L/S', 'chefsaltbaker')
    copyRunViable('DLC+Base L/S', 'DLC+Base C/S', 'wallywarbles')
    copyRunViable('DLC+Base L/S', 'DLC+Base C/S', 'djimmithegreat')
    copyRunViable('DLC+Base L/S', 'DLC+Base C/S', 'drkahlsrobot')
    copyRunViable('DLC+Base L/S', 'DLC+Base C/S', 'calamaria')
        ;[
            'beppitheclown', 'grimmatchstick', 'rumorhoneybottoms', 'drkahlsrobot',
            'sallystageplay', 'wernerwerman', 'captainbrineybeard', 'calamaria',
            'phantomexpress', 'kingdice', 'thedevil'
        ].forEach(boss => copyRunViable('DLC+Base L/S', 'DLC+Base L/S DLC First', boss))
    // scenes
    scenes['DLC+Base'] = scenes['DLC+Base L/S']
    for (const category in scenes) {
        if (allCategories[category]) allCategories[category].scenes = scenes[category]
    }
    allCategories['Legacy'].scenes = [...allCategories['1.1+'].scenes]
    allCategories['Legacy'].scenes[70] = 'level_dice_palace_chips'
    allCategories['Legacy'].scenes[72] = 'level_dice_palace_domino'
    allCategories['Legacy'].scenes[74] = 'level_dice_palace_flying_memory'
    allCategories['NMG'].scenes = allCategories['1.1+'].scenes
    allCategories['DLC'].scenes = allCategories['DLC L/S'].scenes
    allCategories['DLC+Base'].scenes = allCategories['DLC+Base L/S'].scenes
    // rrcData
    rrcData['DLC'] = rrcData['DLC L/S']
    rrcData['DLC+Base'] = rrcData['DLC+Base L/S']
    for (const category in rrcData) {
        allCategories[category].topRuns = rrcData[category]
        const categoryScenes = allCategories[category].scenes
        allCategories[category].rrcTopBests = new Array(categoryScenes.length).fill([])
        rrcData[category].forEach((rrc, index) => {
            const currentRun = allCategories[category].topRuns[index]
            currentRun.rrc = []
            if (rrc.scenes) {
                const savStarSkips = currentRun.starSkips
                if (!savStarSkips) currentRun.starSkips = []
                const rrcStarSkips = rrc.scenes.some(scene => scene.starSkips)
                const savLevelsNeeded = !currentRun.igt
                if (savLevelsNeeded) currentRun.igt = []
                rrc.endTimes = []
                let winIndex = 0
                rrc.scenes.forEach((scene, sceneIndex) => {
                    rrc.endTimes.push(scene.endTime)
                    if (savLevelsNeeded && cupheadBosses[scene.name] && (rrc.scenes[sceneIndex + 1]?.name == 'win' || ['level_devil', 'level_saltbaker'].includes(scene.name))) {
                        currentRun.igt.push(scene.levelTime)
                    }
                    if (scene.name == 'win') {
                        if (!rrcStarSkips) {
                            scene.starSkips = currentRun.starSkips[winIndex] * 2
                        } else if (!savStarSkips) {
                            currentRun.starSkips.push(scene.starSkips / 2 || 0)
                        }
                        winIndex++
                    }
                })
                currentRun.rrc = rrc.scenes
            } else {
                reconstructRRC(category, rrc.endTimes, index)
            }
            let segmentSumBefore = 0
            let segmentSumAfter = 0
            let nextNull = false
            currentRun.splitBefore = []
            currentRun.splitAfter = []
            currentRun.segmentBefore = []
            currentRun.segmentAfter = []
            currentRun.rrc.forEach((scene, sceneIndex) => {
                const segment = sceneIndex == 0 ? scene.endTime : scene.endTime - currentRun.rrc[sceneIndex - 1].endTime
                segmentSumBefore += segment
                segmentSumAfter += segment
                if (scene.name == 'win' || ['level_platforming_1_1F', 'level_mausoleum', 'level_chalice_tutorial', 'level_devil', 'level_saltbaker'].includes(scene.name)) {
                    if (['level_devil', 'level_saltbaker'].includes(scene.name)) {
                        let endTime = scene.endTime
                        if (scene.name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base') {
                            endTime -= 8.45
                        }
                        currentRun.splitBefore.push(endTime)
                    } else if (['level_platforming_1_1F', 'level_mausoleum', 'level_chalice_tutorial'].includes(scene.name)) {
                        currentRun.splitBefore.push(null)
                    } else if (currentRun.rrc[sceneIndex - 1].name != 'level_platforming_1_1F' && !(currentRun.rrc[sceneIndex - 1].name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base')) {
                        currentRun.splitBefore.push(currentRun.rrc[sceneIndex - 1].endTime - 6.45)
                    }
                    if (['level_platforming_1_1F', 'level_mausoleum', 'level_chalice_tutorial'].includes(scene.name)) {
                        currentRun.segmentBefore.push(null)
                        nextNull = true
                    } else if (currentRun.rrc[sceneIndex - 1].name != 'level_platforming_1_1F' && !(scene.name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base')) {
                        if (nextNull) {
                            currentRun.segmentBefore.push(null)
                            segmentSumBefore = segment
                            nextNull = false
                        } else {
                            let result = segmentSumBefore
                            if (sceneIndex < currentRun.rrc.length - 1) {
                                result -= segment
                                if (currentRun.rrc[sceneIndex - 1].name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base') result -= 2
                                if (currentRun.rrc[sceneIndex - 1].name == 'level_veggies' && allCategories[category].name == 'DLC+Base') result += 2
                            } else {
                                result += 6.45
                            }
                            currentRun.segmentBefore.push(result)
                            segmentSumBefore = segment
                        }
                    }
                    let splitAfter = scene.endTime
                    if (scene.name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base') splitAfter -= 8.45
                    if (scene.name != 'level_platforming_1_1F' && currentRun.rrc[sceneIndex - 1].name != 'level_saltbaker') {
                        currentRun.splitAfter.push(splitAfter)
                        if (scene.name == 'level_saltbaker' && allCategories[category].name == 'DLC+Base') segmentSumAfter -= 8.45
                        if (currentRun.rrc[sceneIndex - 1].name == 'level_veggies' && allCategories[category].name == 'DLC+Base') segmentSumAfter += 8.45
                        currentRun.segmentAfter.push(segmentSumAfter)
                        segmentSumAfter = 0
                    }
                }
            })
        })
    }
    commBest['DLC+Base L/S DLC First'].before.unshift(...commBest['DLC L/S'].before)
    commBest['DLC+Base C/S'].before.unshift(...commBest['DLC C/S'].before)
    commBest['DLC+Base C/S'].after.unshift(...commBest['DLC C/S'].after);
    ['NMG', 'DLC L/S', 'DLC+Base L/S', 'DLC+Base L/S DLC First'].forEach(category => {
        const WR = allCategories[category].topRuns[0]
        commBest[category].after = []
        for (let i = 0; i < WR.splitAfter.length; i++) {
            commBest[category].after.push({
                segment: WR.segmentAfter[i],
                segmentRunner: allCategories[category].topRuns[0].name,
                split: WR.splitAfter[i],
                splitRunner: allCategories[category].topRuns[0].name
            })
        }
    })
    organizeAltStrats()
}
function rrcComparisonCollectionPrepare() {
    rrcComparisonCollection = {
        'Top 3 Average': Array.from({ length: runRecapCategory.scenes.length }, () => ({
            segment: 0,
            endTime: 0
        })),
        'Top Average': Array.from({ length: runRecapCategory.scenes.length }, () => ({
            segment: 0,
            endTime: 0
        })),
        "Top Bests": Array.from({ length: runRecapCategory.scenes.length }, () => ({
            segment: Infinity,
            endTime: Infinity
        })),
    }
    const tempTop = runRecapCategory.topRuns.map(run => run.rrc.map(scene => ({ ...scene })))
    tempTop.forEach(run => rrcSegments(run))
    tempTop.forEach((run, index) => {
        rrcComparisonCollection['Player ' + index] = run
        run.forEach((scene, sceneIndex) => {
            const topBestScene = rrcComparisonCollection['Top Bests'][sceneIndex]
            if (scene.segment < topBestScene.segment) {
                topBestScene.name = scene.name
                topBestScene.segment = scene.segment
                runRecapCategory.rrcTopBests[sceneIndex] = [index]
            } else if (scene.segment == topBestScene.segment) {
                runRecapCategory.rrcTopBests[sceneIndex].push(index)
            }
            if (scene.endTime < topBestScene.endTime) {
                topBestScene.endTime = scene.endTime
            }
        })
    })
    for (let i = 0; i < runRecapCategory.scenes.length; i++) {
        rrcComparisonCollection['Top 3 Average'][i].name = runRecapCategory.scenes[i]
        rrcComparisonCollection['Top Average'][i].name = runRecapCategory.scenes[i]
        tempTop.forEach((run, index) => {
            if (index < 3) {
                rrcComparisonCollection['Top 3 Average'][i].endTime += run[i].endTime
                rrcComparisonCollection['Top 3 Average'][i].segment += run[i].segment
            }
            rrcComparisonCollection['Top Average'][i].endTime += run[i].endTime
            rrcComparisonCollection['Top Average'][i].segment += run[i].segment
        })
        rrcComparisonCollection['Top 3 Average'][i].endTime /= 3
        rrcComparisonCollection['Top 3 Average'][i].segment /= 3
        rrcComparisonCollection['Top Average'][i].endTime /= runRecapCategory.topRuns.length
        rrcComparisonCollection['Top Average'][i].segment /= runRecapCategory.topRuns.length
    }
}
function reconstructRRC(category, endTimes, playerIndex) {
    const categoryScenes = allCategories[category].scenes
    bossIndex = 0
    winIndex = 0
    endTimes.forEach((endTime, index) => {
        const newScene = { name: categoryScenes[index], endTime: convertToSeconds(endTime) }
        if (cupheadBosses[newScene.name]) {
            if (!(newScene.name == 'level_dice_palace_main' && categoryScenes[index + 1] != 'win')) {
                newScene.levelTime = allCategories[category].topRuns[playerIndex].igt[bossIndex]
                bossIndex++
            }
        }
        if (newScene.name == 'win') {
            const hasStarSkips = allCategories[category].topRuns[playerIndex].starSkips
            if (hasStarSkips) {
                newScene.starSkips = hasStarSkips[winIndex] * 2
            }
            newScene.hp = true
            if (!cupheadRunNguns[categoryScenes[index - 1]]) newScene.superMeter = true
            if (category == '1.1+') {
                if (['slime', 'flying_blimp', 'flying_bird', 'flying_genie', 'clown', 'robot', 'pirate', 'train', 'dice_palace_main'].includes(categoryScenes[index - 1].slice(6))) {
                    newScene.parries = true
                }
                if (index == 4 && !allCategories[category].topRuns[playerIndex].follies) newScene.parries = true
                if (index == 4) newScene.coins = true
                if (index == 56 && allCategories[category].topRuns[playerIndex].werner) newScene.parries = true
                if (index == 62 && allCategories[category].topRuns[playerIndex].cala) newScene.parries = true
                if (index == 76 && allCategories[category].topRuns[playerIndex].kd) newScene.hp = false
            }
            winIndex++
        }
        allCategories[category].topRuns[playerIndex].rrc.push(newScene)
    })
}
function organizeAltStrats() {
    const uniqueURLs = new Set()
    for (const category in alt) {
        for (const boss in alt[category]) {
            for (const obj of alt[category][boss]) {
                if (!obj.title && !uniqueURLs.has(obj.url)) {
                    altStratNum++
                    uniqueURLs.add(obj.url)
                }
            }
        }
    }
    const chunks = [
        ['1.1+', 'Legacy', 'forestfollies'],
        ['1.1+', 'All Flags 1.1+', 'forestfollies'],
        ['1.1+', 'OG Charge', 'hildaberg'],
        ['1.1+', 'Low% 1.1+', 'hildaberg'],
        ['1.1+', 'NMG', 'hildaberg'],
        ['1.1+', 'NMG', 'grimmatchstick'],
        ['1.1+', 'NMG', 'rumorhoneybottoms'],
        ['1.1+', 'DLC+Base L/S', 'hildaberg'],
        ['1.1+', 'DLC+Base L/S DLC First', 'hildaberg'],
        ['1.1+ Simple', 'Legacy Simple', 'hildaberg'],
        ['Legacy', 'Low% Legacy', 'hildaberg'],
        ['NMG', 'DLC+Base L/S', 'goopylegrande'],
        ['NMG', 'DLC+Base L/S', 'therootpack'],
        ['NMG', 'DLC+Base L/S', 'ribbyandcroaks'],
        ['NMG', 'DLC+Base L/S', 'cagneycarnation'],
        ['NMG', 'DLC+Base L/S DLC First', 'cagneycarnation'],
        ['NMG', 'DLC+Base L/S', 'baronessvonbonbon'],
        ['NMG', 'DLC+Base L/S DLC First', 'baronessvonbonbon'],
        ['1.1+', '100% NMG', 'hildaberg'],
        ['1.1+', '100% NMG', 'grimmatchstick'],
        ['1.1+', '100% 1.1+', 'hildaberg'],
        ['Low% 1.1+', 'OG Charge', 'djimmithegreat'],
        ['DLC L/S', 'DLC OG Charge', 'mausoleum'],
        ['DLC Expert', '300%', 'glumstonethegiant'],
        ['DLC Expert', '300%', 'mortimerfreeze'],
        ['DLC Expert', '300%', 'thehowlingaces'],
        ['DLC Expert', '300%', 'moonshinemob'],
        ['DLC Expert', '300%', 'chefsaltbaker']
    ]
    for (const [copy, paste, boss] of chunks) {
        alt[paste][boss] = alt[copy][boss].map(strat => ({ ...strat, copy: copy }))
    }
    alt['NMG'].captainbrineybeard = alt['1.1+'].captainbrineybeard
        .filter(strat => strat.title || !strat.name.includes('Squid'))
        .map(strat => ({ ...strat, copy: '1.1+' }))
    copyDuplicate('1.1+', DUPLICATE_FOLLIES_1_1, 'forestfollies')
    copyDuplicate('NMG', DUPLICATE_FOLLIES_NMG, 'forestfollies')
    copyDuplicate('DLC L/S', DUPLICATE_MAUS, 'mausoleum')
    copyDuplicate('DLC L/S', DUPLICATE_ESTHER, 'estherwinchester')
    const dlc = bosses.slice(19, 25).map(boss => boss.id)
    const dlcNoEsther = ['glumstonethegiant', 'mortimerfreeze', 'thehowlingaces', 'moonshinemob', 'chefsaltbaker']
    const dlcFirstRest = ['beppitheclown', 'grimmatchstick', 'rumorhoneybottoms', 'sallystageplay', 'wernerwerman', 'captainbrineybeard', 'phantomexpress', 'kingdice', 'thedevil']
    const plane = ['hildaberg', 'wallywarbles', 'djimmithegreat', 'drkahlsrobot', 'calamaria']
    const oneHundredPercent = ['therootpack', 'ribbyandcroaks', 'goopylegrande', 'cagneycarnation', 'baronessvonbonbon', 'wallywarbles']
    copyBulk('1.1+', 'All Flags 1.1+', bosses.slice(0, 19).map(boss => boss.id))
    copyBulk('Low% 1.1+', 'Low% Legacy', LOW_PERCENT)
    copyBulk('DLC L/S', 'DLC+Base L/S', dlcNoEsther)
    copyBulk('DLC L/S', 'DLC+Base L/S DLC First', dlc)
    copyBulk('DLC C/S', 'DLC+Base C/S', dlc)
    copyBulk('DLC+Base L/S', 'DLC+Base L/S DLC First', plane)
    copyBulk('DLC+Base L/S', 'DLC+Base L/S DLC First', dlcFirstRest)
    copyBulk('DLC+Base L/S', 'DLC+Base C/S', plane)
    copyBulk('NMG', 'NMG P/S', plane)
    copyBulk('NMG', 'NMG R/S', plane)
    copyBulk('NMG', '100% NMG', oneHundredPercent)
    copyBulk('1.1+', '100% 1.1+', oneHundredPercent)
    ALT_STRAT_CATEGORIES.forEach(categoryName => {
        const category = allCategories[categoryName]
        buttonID = category.className
        if (['dlc', 'dlcbase'].includes(buttonID) && category.shot1) {
            buttonID = category.className + (category.shot1?.charAt(0) || '') + (category.shot2?.charAt(0) || '')
            if (categoryName == 'DLC+Base L/S DLC First') {
                buttonID = 'dlcbaseFirst'
            }
        }
        document.getElementById(buttonID + 'Button').insertAdjacentHTML(
            'afterend',
            `<div class='altStratNum dim' style='display:none'>${altStratSum(categoryName)}</div>`
        )
    })
    let sum = 0
    OTHER_CATEGORIES.forEach(categoryArray => {
        categoryArray.forEach((altStratCategory, index) => {
            const altStrats = alt[altStratCategory]
            for (const boss in altStrats) {
                for (const obj of altStrats[boss]) {
                    if (!obj.title && !obj.copy) {
                        sum++
                    }
                }
            }
        })
    })
    document.getElementById('otherCategoryButton').insertAdjacentHTML(
        'afterend',
        `<div class='altStratNum dim' style='display:none'>${sum}</div>`
    )
}
function copyRunViable(copy, paste, boss) {
    runViable[paste][boss] = { ...runViable[copy][boss], copy: copy }
    if (vanilla[paste] && vanilla[copy]) {
        if (vanilla[paste][boss] && vanilla[copy][boss]) {
            vanilla[paste][boss] = { ...vanilla[copy][boss], copy: copy }
        }
    }
}
function copyBulk(copy, paste, bosses) {
    bosses.forEach(boss => {
        alt[paste][boss] = alt[copy][boss].map(strat => ({ ...strat, copy: copy }))
    })
}
function copyDuplicate(copy, pasteArray, boss) {
    pasteArray.forEach(category => {
        alt[category][boss] = alt[copy][boss].map(strat => ({ ...strat, copy: copy }))
    })
}
function organizeCategoryLevels() {
    categoryLevels = []
    categoryNames = []
    bossesCopy = [...bosses]
    if (runRecapCategory.name == 'DLC' || (runRecapCategory.name == 'Other' && JUST_DLC.includes(altStratOther))) {
        bossesCopy = bossesCopy.slice(19, 25)
    } else if (runRecapCategory.name != 'DLC+Base' && !(runRecapCategory.name == 'Other' && altStratOther == '300%')) {
        bossesCopy = bossesCopy.slice(0, 19)
    }
    if (runRecapCategory.name == 'Other' && BASE_SIMPLE.includes(altStratOther)) bossesCopy = bosses.slice(0, 17)
    if (runRecapCategory.name == 'Other' && DLCBASE_SIMPLE.includes(altStratOther)) bossesCopy = [...bosses.slice(0, 17), ...bosses.slice(19, 24)]
    bossesCopy.sort((a, b) => (a.order || 0) - (b.order || 0))
    if (runRecapCategory.name == 'Other' && altStratOther == '300%') {
        const elem = bossesCopy.splice(18, 1)[0];
        bossesCopy.splice(21, 0, elem);
    }
    if (runRecapCategory.tabName == 'DLC+Base L/S') {
        const elementsToMove = bossesCopy.slice(0, 6);
        bossesCopy.splice(0, 6);
        bossesCopy.splice(8, 0, ...elementsToMove);
        const elem = bossesCopy.splice(2, 1)[0];
        bossesCopy.unshift(elem);
    }
    bossesCopy.forEach(boss => {
        categoryLevels.push({ name: boss.name, info: boss, runs: [] })
        categoryNames.push(boss.id)
    })
}
function loadRunViableILs() {
    players.forEach(player => {
        player.ILs = new Array(categoryLevels.length).fill(0)
    })
    const numRuns = runRecapCategory.topRuns.length
    categoryLevels.forEach(category => {
        const runViableBoss = runViable[runRecapCategory.tabName][category.info.id]
        const time = runViableBoss.time
        const ILs = runViableBoss.ILs
        ILs.forEach(IL => {
            let playerName = IL.name
            const url = IL.url
            let debug = false
            if (playerName.startsWith("*")) {
                playerName = playerName.slice(1);
                // debug = true
            }
            addPlayer({ name: playerName })
            function addPlayer(player) {
                const initialSize = playerNames.size
                playerNames.add(player.name)
                if (playerNames.size > initialSize) {
                    const playerCopy = { ...player }
                    playerCopy.ILs = new Array(categoryLevels.length).fill(0)
                    players.push(playerCopy)
                    return true
                }
            }
            category.runs.push({ debug: debug, player: { name: playerName }, score: time, url: url })
        })
    })
    savComparisonCollection = {
        "Top Average": [],
        "Top 3 Average": [],
        "Top Bests": new Array(categoryLevels.length).fill(Infinity),
        topBestPlayers: new Array(categoryLevels.length).fill(null),
        "Theory Run": [],
        "Run Viable ILs": []
    }
    runRecapCategory.topRuns.forEach((run, index) => {
        savComparisonCollection['Player ' + (index)] = run.igt
    })
    categoryLevels.forEach((level, levelIndex) => {
        let topSum = 0
        let top3Sum = 0
        runRecapCategory.topRuns.forEach((run, index) => {
            const time = run.igt[levelIndex]
            topSum += time
            if (index < 3) top3Sum += time
            if (Math.floor(time) < savComparisonCollection['Top Bests'][levelIndex]) {
                savComparisonCollection['Top Bests'][levelIndex] = Math.floor(time)
                savComparisonCollection.topBestPlayers[levelIndex] = [index]
            } else if (Math.floor(time) == savComparisonCollection['Top Bests'][levelIndex]) {
                savComparisonCollection.topBestPlayers[levelIndex].push(index)
            }
        })
        savComparisonCollection['Top Average'].push(topSum / numRuns)
        savComparisonCollection['Top 3 Average'].push(top3Sum / (numRuns > 3 ? 3 : numRuns))
        savComparisonCollection['Theory Run'].push((top3Sum + categoryLevels[levelIndex].runs[0].score) / ((numRuns > 3 ? 3 : numRuns) + 1))
        savComparisonCollection['Run Viable ILs'].push(level.runs[0].score)
    })
    if (runRecapCategory.name == '1.1+') savComparisonCollection['TAS'] = runRecapCategory.tas
    commSob = []
    const arr = commBest[runRecapCategory.tabName][splitBefore ? 'before' : 'after']
    arr.forEach((split, index) => {
        commSob.push(index == 0 ? convertToSeconds(split.segment) : (convertToSeconds(commSob[index - 1]) + convertToSeconds(split.segment)))
    })
}