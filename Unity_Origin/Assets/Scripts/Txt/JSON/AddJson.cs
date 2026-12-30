using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.IO;
using Newtonsoft.Json;

[System.Serializable]
public class AddJson : MonoBehaviour
{
    public List<TxtBasic> tb;

    private void Start()
    {
        File.WriteAllText(Application.streamingAssetsPath + "/options.json", JsonConvert.SerializeObject(tb, Formatting.Indented));
    }
}
