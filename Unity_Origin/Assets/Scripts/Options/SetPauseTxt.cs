using UnityEngine;
using UnityEngine.UI;

public class SetPauseTxt : MonoBehaviour
{
    private Text pauTxt;

    private Color col;

    public float speed = 1.4f;
    private sbyte buho = -1;
  
    private void Start()
    {
        pauTxt = GetComponent<Text>();
        col = pauTxt.color;
    }

    private void Update()
    {
        col.a += buho * Time.deltaTime * speed;
        pauTxt.color = col;

        if (col.a <= 0f)
            buho = 1;
        else if (col.a >= 1f)
            buho = -1;
    }

    private void OnDisable()
    {
        col.a = 1f;
        pauTxt.color = col;
    }
}
