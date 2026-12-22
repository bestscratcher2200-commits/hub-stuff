# World-Builder+

---

This code adds several useful commands that are not included in the standard Bloxd features. By combining sphere generation with automatic smoothing, you can easily create natural terrain shapes like spheres, hills, and mountains.

## Contact / Support

* If you have questions or need assistance, please contact us on Discord: **Discord:** `initial_ki`

## 日本人へ
[こちら](https://github.com/kentaki65/World-Builder-/blob/main/%E6%97%A5%E6%9C%AC%E4%BA%BA%E7%94%A8.md)に日本語の説明を載せていますのでそこを参照してください

## Main Features

* Fast world editing
* Command-based behavior customization
* Supports complex terrain

## Commands

### `/brush sphere <radius> <block name> <blocks per tick>`

* When executing the command, it adds attributes to the item you are holding.
* With the item in hand, right-clicking will generate a sphere at your line of sight.

| Configurable Argument | Description                                                                                             | Recommended Value |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- |
| \<radius>              | Specifies the radius of the sphere                                                                      | 5                 |
| \<block name>          | Block used for the sphere. Can also be specified with BlockID.<br>**Must be enclosed in double quotes** | "Grass Block"     |
| \<blocks per tick>     | Controls how many blocks are placed per tick                                                            | 200               |

### Example:

`/brush sphere 6 "Grass Block" 200`

---

### `/brush smooth <area> <blocks per tick> <passes> <strength>`

* When executing the command, it adds attributes to the item you are holding.
* With the item in hand, right-clicking will smooth the terrain at your line of sight.

| Configurable Argument | Description                                                                     | Recommended Value |
| --------------------- | ------------------------------------------------------------------------------- | ----------------- |
| \<area>                | Area to smooth. If 5, it affects a 5x5 area                                     | 10                |
| \<blocks per tick>     | Controls how many blocks are modified per tick                                  | 200               |
| \<passes>              | Number of smoothing passes. Higher values result in stronger terrain flattening | 2                 |
| \<strength>            | How strongly the terrain is averaged. Higher values result in flatter terrain   | 0.2               |

### Example:

`/brush smooth 10 200 2 0.2`

---

### `/wand`

* Grants the player a polyset axe.
* Left-click to select vertices, right-click to delete the most recently set vertex.

| Configurable Argument | Description | Recommended Value |
| --------------------- | ----------- | ----------------- |
| None                  | None        | None              |

### Example:

`/wand`

---

### `/polyset <block name>`

* Fills the interior of a polygon with blocks.
* Automatically fills an arbitrary shape based on the vertices set with `/wand`.
* Please set vertices with the Selection Wand obtained via `/wand` before using this command.

| Configurable Argument | Description                                                                                                    | Recommended Value |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------- |
| \<block name>          | Block to fill the interior with. Can also be specified using BlockID.<br>**Must be enclosed in double quotes** | "Grass Block"     |

### Example:

`/polyset "Gray Concrete"`
